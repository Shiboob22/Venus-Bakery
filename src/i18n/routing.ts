import { defineRouting } from 'next-intl/routing';

// English is the default and lives at `/`; Arabic at `/ar`.
export const routing = defineRouting({
  locales: ['ar', 'en'],
  defaultLocale: 'en',
  localePrefix: 'as-needed',
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];
