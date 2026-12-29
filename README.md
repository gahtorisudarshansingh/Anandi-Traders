# Anandi Traders · Stationery Hub

[**Open the GitHub Pages shop demo**](https://gahtorisudarshansingh.github.io/Anandi-Traders/) · [Owner guide](OWNER-GUIDE.md)

![Anandi Traders stationery collection](public/images/hero.webp)

## Interactive shop demo

GitHub Pages serves the project directly from `docs/`. Browse 25 sample products in nine categories, search the catalogue, save favourites, view galleries and complete a simulated checkout. The demo uses illustrative prices and does not take payment, submit orders or send messages.

The separate owner demo uses a presentation code. This is a local screen lock for demonstrations. It cannot authorize real server operations. Keep all real credentials and private information out of the demo. Owner edits, schedules, images and sample orders are stored in the current browser profile using IndexedDB. Open both pages in the same browser profile to show how a price change updates the storefront. A new browser starts with the published sample catalogue. Clearing site data resets local edits.

Use Node 24, run `npm run install:ci`, then `npm run pages` and commit the generated `docs/` directory to publish a revised starter catalogue. Set sample inventory in `demo/data.ts`. The Pages build uses a local data adapter and simulated checkout. The separate server application below is outside the demo. See [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Server application

The full application uses Vinext, React, TypeScript, Cloudflare Workers, D1 and R2. It includes an owner dashboard, editable catalogue, photo uploads, sale scheduling, WhatsApp enquiries and optional Razorpay checkout for store pickup. Production credentials, site identity, saved edits and customer orders are excluded. The production database and demo data are separate.

## Store information and activation checklist

- Confirm available products and exact variants. The generated product photos illustrate categories and may differ from stock. Replace them with current shop images as available. Confirm permission for public use of the supplied photos and review excerpts.
- Check the two phone numbers and the Saturday closure with the shop. The site uses the primary Google Maps schedule in the supplied dossier. Google’s rating and review count are a snapshot from that material.
- Approve the store’s terms, returns, cancellations, privacy and delivery arrangements. The site quotes delivery on request. It does not advertise the older promotional banners.
- The WhatsApp buttons open drafts addressed to +91 95368 65844. Shoppers review and send them themselves. WhatsApp enquiries are not recorded as paid orders.

## Managing the shop

See `OWNER-GUIDE.md` for the dashboard. The shop uses D1 for saved shop data and orders, R2 for uploaded photos, and Sites sign-in for owner access. The `/admin` page and management API require the verified identity associated with the server secret `STORE_OWNER_EMAIL`. The owner email must match the authorised ChatGPT account. The runtime trusts identity headers supplied by Sites. Never expose this Worker directly on another host without equivalent authenticated identity enforcement and removal of all client-supplied identity headers.

Use **Products** to set all selling prices in rupees. The first save creates the shop record. The catalogue in `app/catalog.ts` and `app/model.ts` supplies initial values only. The optional `SHOP_PRICES_PAISE` variable can seed an unsaved shop. It is ignored once the shop has been saved. The CSV file lists the original product IDs. The source files contain the initial catalogue. Changes in the dashboard live in the hosted database.

Use Node 24 and npm for development. Run `npm run install:ci`, then build and apply both local migrations as described below. To exercise the local Sites login simulator, place `STORE_OWNER_EMAIL="seedy@sites.test"` in an ignored `.dev.vars` file for local development only. Run `npm run dev` and visit the printed local address followed by `/admin`. The simulator is for local testing only. Keep real secrets in the hosting environment.

A cart with any unpriced line goes to enquiry. The online payment ceiling is ₹1,00,000 per order and quantities are limited to 999 per item. For larger purchases use the bulk enquiry form.

## Online payments

1. Use the shop’s Razorpay merchant account. Start with test credentials. Set the Worker secrets `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` through the hosting environment’s secret settings. Never include a merchant secret in browser code, source control, email or chat. For local development use an ignored `.dev.vars` file.
2. Configure the store’s test prices. A pickup cart with all lines priced and a configured key enables the payment button. Confirm the test label. The API in `app/api/checkout/route.ts` computes totals, creates the provider order, saves it to D1, verifies the checkout signature and checks for a captured INR payment with the expected order and amount.
3. Enable automatic capture in the merchant account or establish a capture process. On a host reachable by Razorpay, subscribe to `payment.captured` with the HTTPS endpoint `/api/checkout`. Set a separate matching `RAZORPAY_WEBHOOK_SECRET` on the server. Private previews normally require sign-in and cannot receive public webhooks. The callback verification flow works independently. Reconcile pending orders in the merchant dashboard before fulfilling or requesting another payment.
4. Test successful and cancelled checkouts, a payment that remains pending and delayed webhook delivery in the merchant test environment. Ensure the shop can access its orders. Reconcile the test amounts and verify pickup communications. Only then replace the test keys and webhook settings with the merchant’s live values and approved prices.
5. Use the dashboard’s **Orders** section or the hosting database viewer to inspect `shop_orders`. Only rows marked `paid` represent confirmed live captures. Test records are marked `test_pending` or `test_paid`. Customer collection details reside in D1. Check the merchant dashboard for refunds or disputes before fulfilment. Manage fulfilment, retention, inventory and refunds manually. The site does not automatically send order alerts.

See [Razorpay Standard Checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/) and [webhook verification](https://razorpay.com/docs/webhooks/validate-test/).

## Local database and verification

```sh
node node_modules/typescript/bin/tsc --noEmit
node scripts/checkout-test.mjs
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_lazy_loa.sql
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_nifty_nico_minoru.sql
npm start
```

Apply each local migration once on a fresh database. The hosted deployment applies both tracked migrations separately. The offline checkout test uses simulated provider responses and in-memory SQLite. It does not submit a transaction.

## Media

The supplied images of the owner, storefront, interior, award and books were optimised as WebP files. The built-in ImageGen tool produced the main campaign images and two product sheets. See `IMAGE-PROMPTS.md` for the full prompts and paths. Outfit and DM Sans are served locally with their licenses under `public/fonts`.
