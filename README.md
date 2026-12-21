# Venus Bakery & Café

Website and online ordering for Venus Bakery & Café, Mahkama Square, Heliopolis. English at `/`, Arabic (RTL) at `/ar`.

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

## Status

All pages and the motion layer are built. It is a demo, not launch-ready: see [HANDOFF.md](HANDOFF.md) for what's done, how the code fits together and what blocks a launch.
