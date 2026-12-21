# Handoff: Venus Bakery & Café website

Read this first when you pick the project up. It covers what is built, how it fits together, and what blocks a launch.

## Where things stand

- The whole design from the Claude Design handoff is built and merged to `main` ([PR #1](https://github.com/Shiboob22/Venus-Bakery/pull/1)). The handoff's nine build steps are all done.
- **Orders are real.** Checkout posts to `/api/orders`, which saves the order in Neon Postgres, gives it a number (`V-1001` and up) and emails the customer and the bakery through Gmail. Payment is cash on delivery or at pickup. The store sees and updates orders at `/admin`. See [Orders](#orders).
- It is still not launch-ready: a lot of the copy is placeholders and most photos are missing. See [Launch blockers](#launch-blockers).
- It is deployed on Vercel (project `venus-bakery`), from `main`.
- The design source is the Claude Design artifact `https://claude.ai/code/artifact/5e38a9e5-165b-496e-ab06-02e2384b1f78`. `project/VenusPrototype.dc.html` is the visual source of truth, and `project/design_handoff_venus_website/` holds the README, copy, catalog, placeholders and brand assets. Where the README and the prototype disagree, the code follows the prototype.

## Run it

```bash
npm install
```

```bash
npm run dev
```

English is at `/` and Arabic (RTL) at `/ar`. Before you commit, run all three of these; they all pass on `main`:

```bash
npm run build
```

```bash
npm run typecheck
```

```bash
npm test
```

Run `typecheck` after `build`: the build generates the route types (`PageProps<'/[locale]/…'>`) that `tsc` needs.

## Stack

- Next.js 16.5 App Router, React 19.3, TypeScript 5.9 and next-intl 4.16, plus `@neondatabase/serverless` (orders) and `nodemailer` (order emails).
- The middleware file is `src/proxy.ts` (Next 16's name for it).
- Styling is CSS Modules plus `src/app/globals.css`, which holds the tokens and the shared classes (`.btn`, `.chip`, `.strip`, `.gutter`, `.h1`–`.h3`, `.kicker`, `.desk-only` / `.mob-only`). The mobile breakpoint is `max-width: 1023px`.
- Fonts come from `next/font`: Readex Pro for UI, Fraunces (with its SOFT, WONK and opsz axes) for English display, and Aref Ruqaa for Arabic display.
- Tests use the built-in Node test runner on `src/lib/*.test.ts`, with type stripping.

## Map

| Path | What it is |
|---|---|
| `messages/ar.json`, `messages/en.json` | All UI copy. `[Bracketed]` values are placeholders. Lists are read with `t.raw`. |
| `src/i18n/` | Routing (en default, `localePrefix: 'as-needed'`, no locale detection), the request config and the navigation helpers. |
| `src/data/catalog.json`, `catalog.ts` | 8 categories, 105 products, featured ids, bundles, gift boxes, delivery zones and time slots. `priceOf(key)` gives the price of a bag line. |
| `src/data/site.ts` | Phone, hours, Talabat, Instagram and maps links. |
| `src/lib/format.ts` | `money`, `isolate` (wraps `[placeholders]` in bidi isolates), `searchKey` (Arabic-aware search folding) and `needleAngle`. |
| `src/lib/order.ts` | Checkout validation (Egyptian mobile, with or without +20, and email), `subtotal`, and `parseOrder`, the server-side check of a posted order. |
| `src/lib/db.ts`, `src/lib/mail.ts` | Server only. The `orders` table (created on first use) and the order emails. |
| `src/app/api/orders/route.ts` | `POST` places an order. |
| `src/app/admin/` | The store's orders page, with its own root layout and no locale routing. |
| `src/lib/variants.ts` | Groups flavour or fill variants into families. The menu shows one card per family. |
| `src/lib/motion.ts` | Pure maths for the motion layer, with tests. |
| `src/components/BagProvider.tsx` | Client state: bag, zone, fulfilment, saved orders and favourites. It persists to localStorage (`venus-bag-v1`, `venus-zone-v1`, `venus-orders-v1`, `venus-favs-v1`). The first Add opens the zone picker. |
| `src/components/Motion.tsx` | The motion layer: page doors, scroll reveals, scroll scrub, fly-to-bag, number ticks and nav ink. All of it is off under `prefers-reduced-motion`. |
| `src/components/Intro.tsx`, `intro.ts`, `Intro.css` | The welcome intro, shown on the first Home visit of each session. A head script in the layout turns it on before first paint. |
| `src/app/[locale]/…` | The pages: Home, menu, menu/[id], checkout, order, ramadan, story, visit, account and more. |
| `public/brand`, `public/photos` | Logos, patterns and the 7 approved photos. |

## Conventions to keep

- Every string goes in both message files. Brackets are placeholders: `isolate()` wraps them automatically, so they render correctly inside Arabic text.
- Prices, times and phone numbers go inside `<bdi>`.
- Use logical CSS properties (`inset-inline`, `margin-inline-start`) so RTL works.
- Dialogs use the native `<dialog>` through `useDialog`.
- Menu state (category, tab, search, filters) lives in the URL query, so back, share and the language toggle keep it.
- Motion hooks are `data-*` attributes (`data-px`, `data-sepia`, `data-proof`, `data-knead`, `data-bagtarget`, `data-badge`, `data-noreveal`, …), read by `Motion.tsx`. Programmatic navigation goes through `navigate(router, href)` so the doors run.
- Known limits are marked in code as `shortcut: <limit>, <when to upgrade>`. Search for `shortcut:` to list them.
- Do not run the prototype's scripts. Read the prototype as text only.

## Orders

- Flow: `CheckoutView` posts the form and bag to `/api/orders`. `parseOrder` re-checks every field and the bag against the catalog and recomputes the subtotal, so the browser's prices are never trusted. The order is saved and the number returned. Emails go out after the response (`after()`), so a mail failure never loses an order. The browser also keeps a copy in `venus-orders-v1` for the confirmation and Account pages.
- Vercel environment variables:
  - `DATABASE_URL`: set by the Neon integration. Preview and Production share the same database.
  - `GMAIL_USER` and `GMAIL_APP_PASSWORD`: the Gmail address and a 16-character app password (Google account → Security → 2-Step Verification → App passwords). Without them, orders are still saved but no email goes out.
  - `BAKERY_EMAIL` (optional): where new-order alerts go. It defaults to `GMAIL_USER`.
  - `ADMIN_PASSWORD`: the password for `/admin`. Changing it signs every browser out.
- `/admin` lists the latest 200 orders, newest first, and refreshes every 30 seconds. Staff set each order to New, Preparing, Out / ready, Delivered or Cancelled.
- To test locally without Neon, point the driver at a local Postgres. The driver talks HTTP to `https://<host>/sql`, so a small fetch shim backed by `pg` works.

## Launch blockers

1. **Email from a real domain.** Order emails go through Gmail SMTP with an app password (about 500 a day) because there is no domain yet. Once there is one, verify it in Resend (already installed on the Vercel team) and move `src/lib/mail.ts` to it. There is no SMS or WhatsApp alert yet.
2. **Placeholder content.** There are about 20 distinct placeholders in `messages/*.json`, plus the zones, slots and contact details in `catalog.json` and `site.ts`:
   - delivery areas, delivery fee, cut-off time and time slots;
   - phone, hours and Talabat link;
   - the Eid date and the order-ahead dates;
   - bundle and gift box contents and prices (they count as 0 in totals for now);
   - ingredients and allergens;
   - Our story text (founding family, oven history, milestones, bakers).

   The full list is in the handoff's `content/placeholders.json`. To find the placeholders in the code, search for `[`.
3. **Photos.** Only 7 are in. Product cards and the story's archive photos render as sand-coloured slots until real shots are added (`Photo` with a `src`).
4. **Prices.** The 105 prices come from the prototype and haven't been confirmed with the bakery.
5. **No accounts.** The Account page shows only this browser's orders and favourites. "Hello [name]" stays a placeholder until there is sign-in.
6. **Domain.** The site runs on its Vercel URL; there is no custom domain yet.

## Deliberate cuts

- **Mixed box (kilo) picker:** not built, because the catalog has no kilo products.
- **Notify me** (for sold-out items): not built, because no product is marked sold out. The menu's "available only" filter and sold-out sorting are in place for when one is.
- **"Add to calendar" on the confirmation:** not built. The prototype's button only changes its label, and the slots are placeholders.
- **The prototype's "Placeholders" screen:** not built. Use `content/placeholders.json` instead.
- **Intro:** the 700 ms loading screen and the header wordmark slide are skipped. The header logo fades in instead.

## Suggested next steps

1. Fill in the placeholder content and photos as the Venus team confirms them, starting with the delivery fee, which is not yet added to totals.
2. Get a domain, then move order emails to Resend.
