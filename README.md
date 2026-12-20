# Venus Bakery & Café

Website and online ordering for Venus Bakery & Café, Mahkama Square, Heliopolis. Arabic (RTL) at `/`, English at `/en`.

Built with Next.js (App Router), TypeScript, next-intl and CSS Modules, from the Claude Design handoff (`VenusPrototype.dc.html` is the visual source of truth).

```bash
npm install
npm run dev
```

## Layout

- `messages/ar.json`, `messages/en.json`: UI copy. `[Bracketed]` values are placeholders the Venus team still needs to confirm.
- `src/data/catalog.json`: categories and the 105-item menu with prices, taken from the prototype.
- `src/data/site.ts`: phone, hours, Talabat and maps links.
- `src/app/globals.css`: colour, type and spacing tokens, shared button and type classes.
- `public/brand`, `public/photos`: logos, patterns and the approved photos. Shots not taken yet render as sand blocks.

## Build status

Done: tokens, fonts, RTL/i18n; header, footer and mobile tab bar; product card, bundle card and Add/stepper; Home.
Next: Menu and Product; bag drawer, zone picker, checkout and confirmation; Ramadan, Story, Visit, Account and More; motion layer; intro.
