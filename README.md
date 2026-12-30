Supabase + eSewa setup

The storefront is already configured for this Supabase project and the live Netlify URL. Complete these one-time dashboard steps to turn on the dynamic catalog and real eSewa sandbox payment.

1. Create the database

In Supabase, open SQL Editor → New query, paste the complete contents of supabase/migrations/202612280001_store.sql, then click Run. The products table is now the catalog source. You can add, change, hide (active = false), or reorder products in Table Editor without editing JavaScript.

2. Deploy the three Edge Functions

Install the Supabase CLI, log in, then run from this project folder:

supabase link --project-ref dhtlrenjdupvitzvbzft
supabase functions deploy create-esewa-payment
supabase functions deploy esewa-callback
supabase functions deploy get-order
3. Set function secrets

Use eSewa's UAT/sandbox credentials first. Get the current sandbox secret and test customer details directly from eSewa's ePay documentation; do not put a secret in this repository or in the browser.

supabase secrets set SITE_URL=https://knitthenknot.netlify.app
supabase secrets set ESEWA_FORM_URL=https://rc-epay.esewa.com.np/api/epay/main/v2/form
supabase secrets set ESEWA_STATUS_URL=https://rc.esewa.com.np/api/epay/transaction/status/
supabase secrets set ESEWA_PRODUCT_CODE=EPAYTEST
supabase secrets set ESEWA_SECRET_KEY='PASTE_THE_CURRENT_ESEWA_UAT_SECRET_HERE'
supabase secrets set ESEWA_SUCCESS_URL=https://dhtlrenjdupvitzvbzft.supabase.co/functions/v1/esewa-callback
supabase secrets set ESEWA_FAILURE_URL=https://dhtlrenjdupvitzvbzft.supabase.co/functions/v1/esewa-callback
After testing succeeds, replace only the four eSewa UAT values with your live merchant values and redeploy the two payment functions. eSewa issues live merchant credentials after its onboarding/approval process.

4. Publish this frontend

Deploy the edited js/app.js to Netlify. The catalog will load from Supabase automatically. At checkout the browser sends only cart IDs and quantities to the Edge Function; it recalculates prices from the database, signs the eSewa request on the server, and verifies the callback plus eSewa status endpoint before it records an order as paid.

Important

SUPABASE_SERVICE_ROLE_KEY is automatically available to Supabase Edge Functions. Never add it to js/app.js or a Netlify browser variable.
The Supabase publishable key in js/app.js is intentionally public. Row Level Security allows it to read active products only.
This implementation intentionally removed the fake card/QR completion path; it redirects to actual eSewa so the payment evidence is real.
