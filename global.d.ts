import type { routing } from "@/i18n/routing";

declare module "next-intl" {
  interface AppConfig {
    // Locale is type-checked against the configured locales.
    Locale: (typeof routing.locales)[number];
    // Messages are intentionally not strictly typed here: namespaces such as
    // `about` and `metadata` contain arrays (intro_data, keywords, …), which
    // next-intl's NamespaceKeys excludes. Casting every one of those call sites
    // would add noise without runtime benefit.
  }
}
