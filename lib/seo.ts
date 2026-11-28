import type { Metadata } from "next";

import { siteConfig } from "@/config/site.config";
import { i18n, type Locale } from "@/i18n/config";

export const OG_LOCALES: Record<Locale, string> = {
  en: "en_US",
  es: "es_ES",
  fr: "fr_FR",
};

export function localeUrl(locale: Locale, path = ""): string {
  return `${siteConfig.url}/${locale}${path}`;
}

/** hreflang map for a page, including x-default. */
export function localeAlternates(
  path = "",
): Record<string, string> {
  return {
    ...Object.fromEntries(
      i18n.locales.map((locale) => [locale, localeUrl(locale, path)]),
    ),
    "x-default": localeUrl(i18n.defaultLocale, path),
  };
}

type PageMetadataInput = {
  locale: Locale;
  path?: string;
  title: string;
  description: string;
  keywords?: string[];
};

/**
 * Builds a complete, locale-aware metadata object for a page. Keeping this in
 * one place guarantees canonical URLs, hreflang and OpenGraph stay in sync.
 */
export function buildPageMetadata({
  locale,
  path = "",
  title,
  description,
  keywords,
}: PageMetadataInput): Metadata {
  const canonical = localeUrl(locale, path);
  const alternateLocale = i18n.locales
    .filter((l) => l !== locale)
    .map((l) => OG_LOCALES[l]);

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical,
      languages: localeAlternates(path),
    },
    openGraph: {
      type: "website",
      locale: OG_LOCALES[locale],
      alternateLocale,
      url: canonical,
      siteName: title,
      title,
      description,
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: title,
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: siteConfig.xCreator,
      images: ["/twitter-image.png"],
    },
  };
}
