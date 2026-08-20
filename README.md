# B2B Catalog

A mobile-first wholesale ordering app built on top of **Zoho Inventory**. Authenticated
trade customers browse the live catalog (products, variants, stock, images), add to
cart, and check out — placing a real Sales Order in Zoho Inventory.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Auth.js (NextAuth v5) — email/password accounts, JWT sessions
- Prisma + SQLite — stores app accounts and each user's cart (swap `DATABASE_URL` for
  Postgres/MySQL in production)
- Zoho Inventory REST API — source of truth for products, pricing, stock, customers,
  and sales orders (`src/lib/zoho.ts`)

No product or order data is duplicated locally: the catalog and order history are read
straight from Zoho on every request. The local database only holds app-login
credentials and each shopper's in-progress cart.

## How it maps to Zoho

- **Catalog** — `Item Groups` (with variant attributes, e.g. size/colour) and
  standalone `Items` become product cards. Product images are proxied through
  `/api/item-image/[itemId]` using the API item image endpoint.
- **Accounts** — registering creates (or reuses) a Zoho `Contact` of type `customer`,
  linked to the local user via `zohoContactId`.
- **Checkout** — placing an order calls `Create Sales Order` with the cart's line
  items against the customer's `contact_id`.
- **Order history** — `List/Get Sales Orders` filtered by `customer_id`.

## Getting started

1. Create a Zoho self-client (Server-based Application) at the API console for your
   Zoho region and generate a refresh token with these scopes:
   `ZohoInventory.items.READ,ZohoInventory.contacts.CREATE,ZohoInventory.contacts.READ,ZohoInventory.salesorders.CREATE,ZohoInventory.salesorders.READ`
2. Copy `.env.example` to `.env` and fill in `ZOHO_CLIENT_ID`, `ZOHO_CLIENT_SECRET`,
   `ZOHO_REFRESH_TOKEN`, `ZOHO_ORGANIZATION_ID`, `ZOHO_REGION` (`com`, `eu`, `in`, …)
   and a generated `AUTH_SECRET`.
3. Install dependencies and set up the database:

   ```bash
   npm install
   npx prisma migrate dev
   ```

4. Run the dev server:

   ```bash
   npm run dev
   ```

5. Visit `/register` to create a trade account, then sign in and start ordering.

## Notes on the B2B model

- Every route except `/login` and `/register` requires authentication
  (`src/middleware.ts`) — there's no public storefront, matching a typical wholesale
  portal where pricing is only visible to approved buyers.
- The `User.approved` flag (default `true`) exists so you can gate new sign-ups behind
  manual admin approval later without a schema change — flip the default and add an
  approval screen when you need it.
- Pricing shown is each item's Zoho sales `rate`. If you use Zoho price books for
  tiered/customer-specific pricing, extend `src/lib/zoho.ts` to resolve the price book
  assigned to the signed-in customer.
