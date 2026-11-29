# ShopLedger

## Stack
- Node.js application using Express 4 and body-parser.
- Browser UI uses static HTML, CSS, and JavaScript served from `public/`.
- Application data is stored as JSON in `data/db.json` through `lib/store.js`.

## Module map
- `routes/customers.js`: reads customer and settlement data; records Khata settlements.
- `routes/orders.js`: lists, reads, creates, and cancels orders.
- `routes/products.js`: lists products and active coupons.
- `routes/reports.js`: serves dashboard and GST reports, pricing previews, and admin export.
- `lib/coupons.js`: normalizes, validates, lists, and calculates coupons from config.
- `lib/dates.js`: date formatting and date-key normalization.
- `lib/inventory.js`: product lookup, sellable stock checks, stock updates, and inventory summaries.
- `lib/invoice.js`: computes invoice figures and renders printable invoice HTML.
- `lib/ledger.js`: customer balances, Khata charges/reversals, and settlements.
- `lib/orders.js`: adds, retrieves, cancels, and filters orders.
- `lib/pricing.js`: computes subtotals, discounts, GST totals, and line breakdowns.
- `lib/reports.js`: builds dashboard and GST reconciliation report data.
- `lib/store.js`: reads and writes `data/db.json` and appends audit entries.
- `lib/tax.js`: resolves GST rates and splits tax into CGST and SGST.

## Commands
- Start the app: `npm start` (runs `node server.js`).
- Run tests: `node --test`.

## Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket
Invoice total and GST breakdown do not match what the customer was billed.
Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
