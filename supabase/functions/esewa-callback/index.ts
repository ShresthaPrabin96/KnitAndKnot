import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const encoder = new TextEncoder();
async function hmacBase64(message: string, secret: string) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return btoa(String.fromCharCode(...new Uint8Array(signature)));
}
const redirect = (path: string) => Response.redirect(Deno.env.get("SITE_URL")! + path, 302);

Deno.serve(async (request) => {
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const url = new URL(request.url);
  const raw = url.searchParams.get("data");
  if (!raw) return redirect("/#payment?status=cancelled");
  try {
    const payload = JSON.parse(atob(raw.replace(/-/g, "+").replace(/_/g, "/")));
    const required = ["transaction_code", "status", "total_amount", "transaction_uuid", "product_code", "signed_field_names"];
    const signed = String(payload.signed_field_names).split(",");
    if (!required.every((field) => signed.includes(field))) throw new Error("Incomplete signed response.");
    const message = signed.map((field: string) => `${field}=${payload[field]}`).join(",");
    if (await hmacBase64(message, Deno.env.get("ESEWA_SECRET_KEY")!) !== payload.signature) throw new Error("Invalid payment signature.");
    const { data: attempt } = await admin.from("payment_attempts").select("*, orders(*)").eq("transaction_uuid", payload.transaction_uuid).single();
    if (!attempt || payload.product_code !== Deno.env.get("ESEWA_PRODUCT_CODE")) throw new Error("Unknown payment.");
    if (Number(String(payload.total_amount).replaceAll(",", "")) !== Number(attempt.amount) || payload.status !== "COMPLETE") throw new Error("Payment is not complete.");
    const statusUrl = new URL(Deno.env.get("ESEWA_STATUS_URL")!);
    statusUrl.searchParams.set("product_code", payload.product_code);
    statusUrl.searchParams.set("total_amount", String(attempt.amount));
    statusUrl.searchParams.set("transaction_uuid", payload.transaction_uuid);
    const statusResponse = await fetch(statusUrl);
    const status = await statusResponse.json();
    if (!statusResponse.ok || status.status !== "COMPLETE") throw new Error("eSewa status check did not complete.");
    await admin.from("payment_attempts").update({ status: "complete", gateway_response: payload, completed_at: new Date().toISOString() }).eq("id", attempt.id).eq("status", "pending");
    await admin.from("orders").update({ status: "paid", paid_at: new Date().toISOString() }).eq("id", attempt.order_id).eq("status", "pending");
    return redirect("/#confirmation?order=" + attempt.order_id);
  } catch (error) {
    console.error(error);
    return redirect("/#payment?status=failed");
  }
});
