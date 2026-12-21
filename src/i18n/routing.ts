import { defineRouting } from 'next-intl/routing';

// Arabic is the default and lives at `/`; English at `/en`.
export const routing = defineRouting({
  locales: ['ar', 'en'],
  defaultLocale: 'ar',
  localePrefix: 'as-needed',
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];
