# Payments setup and launch checklist

## Current state

The project now contains a Razorpay Standard Checkout integration scaffold with server-side order creation, payment signature checks, payment webhooks, and one-of-one inventory reservations in Supabase. It is deliberately restricted to Razorpay Test Mode and disabled unless ENABLE_CHECKOUT=true is set. No API credentials are included in the repository, and these changes have not been deployed.

Use sample buyer data only during test setup. Test-mode order details are stored in the configured Supabase project; the test checkout also shares the test buyer name, email, and phone with Razorpay. Do not enter real customer data or enable checkout on the public production site during this phase.

## Services

- Vercel serves the existing static site and the /api server functions.
- Supabase Postgres holds painting availability, temporary reservations, and test orders.
- Razorpay Standard Checkout provides the hosted payment interface. The server creates Razorpay Orders and verifies payments; a signed order.paid webhook confirms captured payments.

The API calculates the price from the server's painting records: ₹6,000 per painting. It currently adds a draft flat India shipping estimate of ₹650 per order. Confirm the real shipping amount before launch; the checkout amount is calculated again on the server.

## Accounts and eligibility

Razorpay's Terms require account users to be at least 18 years old. An eligible adult must own the Razorpay account and complete its KYC and business verification. Keep the API credentials in that adult's Vercel project settings; do not paste them into chat, commit them, or place them in browser JavaScript.

## Supabase setup

1. Create a Supabase project for this portfolio.
2. In its SQL editor, run supabase/migrations/20261226000100_commerce.sql.
3. Keep the service_role key private. The API uses it only on the server; never expose it as a browser/public environment variable.
4. The migration seeds the seven paintings at ₹6,000 each. It creates reservations that expire after 15 minutes and marks a painting sold only after a captured payment is confirmed.
5. Use the Supabase dashboard to review test orders and update stock if a painting is returned to available status. The public website has no admin login.

## Vercel Preview environment

The site lives in the repository subfolder guru-gallery. Set the Vercel project Root Directory to guru-gallery so the static pages and api functions are built from the right folder.

Add these variables to the Preview environment first, then redeploy a preview deployment:

    SUPABASE_URL=https://your-project.supabase.co
    SUPABASE_SERVICE_ROLE_KEY=<server-only Supabase service_role key>
    RAZORPAY_KEY_ID=rzp_test_...
    RAZORPAY_KEY_SECRET=<Razorpay test key secret>
    RAZORPAY_WEBHOOK_SECRET=<test webhook secret>
    PUBLIC_SITE_URL=https://your-production-domain.example
    PAYMENTS_MODE=test
    ENABLE_CHECKOUT=true

Vercel's VERCEL_URL environment value is also accepted for matching a preview deployment's own origin. Keep ENABLE_CHECKOUT=false in Production during testing. Never use a live Razorpay key in this test-only build; the API rejects non-test keys.

## Razorpay Test Mode setup

1. The adult account holder signs in to the Razorpay Dashboard and switches to Test Mode.
2. Generate Test Mode API keys and add the key ID and key secret to Vercel Preview variables.
3. Add a webhook in Test Mode pointing to https://<preview-deployment>/api/webhook.
4. Subscribe to the order.paid event and set a webhook secret. Put the same secret in RAZORPAY_WEBHOOK_SECRET.
5. Confirm that Razorpay is configured to capture payments automatically, or configure capture according to the account's payment workflow.
6. Use Razorpay's test checkout methods and sample names, phone numbers, addresses, and emails. Verify successful and failed attempts, duplicate clicks, two sessions trying to reserve the same painting, inventory updates, and the needs_refund path for a late payment after a reservation expires.

The local file server does not implement Vercel API functions. Use a Vercel Preview deployment for a full checkout flow.

## Before accepting real orders

Do not enable real payments until an adult account holder has reviewed and completed these items:

- Finish Razorpay account activation and confirm live payment methods and automatic capture settings in the Dashboard.
- Confirm the seller identity and public contact details that should appear on the site.
- Set the shipping charge and delivery timeline for India. The current ₹650 figure is only a draft estimate.
- Decide the cancellation, return, and refund terms for original paintings and publish accurate customer-facing policies.
- Publish a privacy notice that explains the buyer details collected (name, email, phone, and delivery address), the purpose of collecting them, and the services receiving them (Razorpay and Supabase).
- Add the real contact and support details required by the payment provider for website review.
- Test the whole flow in Preview and verify order status in both Supabase and Razorpay.
- Review order fulfillment and refund handling. A rare paid-but-unavailable case is marked needs_refund for manual action in the Razorpay Dashboard; it is not automatically refunded by this scaffold.
- Review applicable business, tax, privacy, and consumer requirements with the responsible adult or a qualified adviser.

Razorpay's Web Standard Checkout guide requires server-created Orders and server-side signature verification. Its webhook guidance recommends validating the raw-body signature and handling retries safely. See the official Standard Checkout integration steps (https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps), webhook guide (https://razorpay.com/docs/webhooks), and account setup guide (https://razorpay.com/docs/payments/set-up).

## Live-mode work still required

This scaffold intentionally has no live-mode switch. Once an eligible adult completes the account and website review, live keys and live webhook configuration must be added through a separately reviewed code change and tested deployment. Do not change PAYMENTS_MODE or place live keys in this build expecting it to work; it is designed to reject them.
