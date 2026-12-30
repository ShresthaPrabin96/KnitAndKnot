import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type" };
const encoder = new TextEncoder();
const formatAmount = (value: number) => String(Math.round(value * 100) / 100);

async function hmacBase64(message: string, secret: string) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return btoa(String.fromCharCode(...new Uint8Array(signature)));
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { items } = await request.json();
    if (!Array.isArray(items) || !items.length) throw new Error("Your cart is empty.");
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const ids = [...new Set(items.map((item: { id: string }) => item.id))];
    const { data: products, error } = await admin.from("products").select("id,name,price,active").in("id", ids).eq("active", true);
    if (error || !products || products.length !== ids.length) throw new Error("One or more products are unavailable.");
    const catalog = new Map(products.map((product) => [product.id, product]));
    const orderItems = items.map((item: { id: string; quantity: number }) => {
      const quantity = Math.max(1, Math.min(20, Number(item.quantity) || 1));
      const product = catalog.get(item.id)!;
      return { product_id: product.id, name: product.name, price: Number(product.price), quantity };
    });
    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = 100;
    const total = subtotal + shipping;
    const orderNumber = "KNK" + crypto.randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase();
    const { data: order, error: orderError } = await admin.from("orders").insert({ order_number: orderNumber, items: orderItems, subtotal, shipping, total }).select().single();
    if (orderError) throw orderError;
    const transactionUuid = "KNK-" + crypto.randomUUID();
    const { error: attemptError } = await admin.from("payment_attempts").insert({ order_id: order.id, transaction_uuid: transactionUuid, amount: total });
    if (attemptError) throw attemptError;
    const productCode = Deno.env.get("ESEWA_PRODUCT_CODE")!;
    const totalAmount = formatAmount(total);
    const fields = { amount: formatAmount(subtotal), tax_amount: "0", product_service_charge: "0", product_delivery_charge: formatAmount(shipping), total_amount: totalAmount, transaction_uuid: transactionUuid, product_code: productCode, success_url: Deno.env.get("ESEWA_SUCCESS_URL")!, failure_url: Deno.env.get("ESEWA_FAILURE_URL")!, signed_field_names: "total_amount,transaction_uuid,product_code" };
    const message = `total_amount=${fields.total_amount},transaction_uuid=${fields.transaction_uuid},product_code=${fields.product_code}`;
    const signature = await hmacBase64(message, Deno.env.get("ESEWA_SECRET_KEY")!);
    return Response.json({ gateway_url: Deno.env.get("ESEWA_FORM_URL")!, fields: { ...fields, signature } }, { headers: cors });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Payment setup failed." }, { status: 400, headers: cors });
  }
});
