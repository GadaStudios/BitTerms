import React from "react";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";

import "@/app/globals.css";
import { siteConfig } from "@/config/site.config";
import { fontVariable } from "@/lib/fonts";
import { routing } from "@/i18n/routing";
import type { Locale } from "@/i18n/config";
import { GlobalProvider } from "@/components/provider";
import { JsonLd } from "@/components/structured-data";
import { env } from "@/lib/env";

type LocaleParams = { locale: string };

function resolveLocale(locale: string): Locale {
  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }
  return locale as Locale;
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export async function generateMetadata(props: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const { locale } = await props.params;
  // generateStaticParams only emits valid locales, so this cast is safe.
  const resolvedLocale = locale as Locale;

  const t = await getTranslations({ locale: resolvedLocale, namespace: "metadata" });

  return {
    title: {
      default: t("title"),
      template: `%s - ${t("title")}`,
    },
    description: t("description"),
    keywords: t.raw("keywords"),
    metadataBase: new URL(siteConfig.url),
    authors: [{ name: t("title"), url: siteConfig.url }],
    creator: t("title"),
    publisher: t("title"),
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: t("title"),
    },
    icons: {
      icon: "/icon.png",
      shortcut: "/shortcut-icon.png",
      apple: "/apple-icon.png",
    },
    manifest: "/manifest.json",
    category: "Education",
  };
}

export default async function LocaleLayout(props: {
  children: React.ReactNode;
  params: Promise<LocaleParams>;
}) {
  const { locale } = await props.params;
  const resolvedLocale = resolveLocale(locale);

  // Opts every page below this layout into static rendering.
  setRequestLocale(resolvedLocale);

  const [messages, t] = await Promise.all([
    getMessages({ locale: resolvedLocale }),
    getTranslations({ locale: resolvedLocale, namespace: "metadata" }),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteConfig.url}/#website`,
        name: t("title"),
        description: t("description"),
        url: `${siteConfig.url}/${locale}`,
        inLanguage: locale === "en" ? "en-US" : locale,
        isAccessibleForFree: true,
        publisher: { "@id": `${siteConfig.url}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${siteConfig.url}/${locale}?term={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        "@id": `${siteConfig.url}/#organization`,
        name: t("title"),
        url: siteConfig.url,
        logo: `${siteConfig.url}/icon.png`,
        sameAs: [env.twitterUrl, env.linkedinUrl, env.githubUrl],
      },
    ],
  };

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={fontVariable("flex flex-1 flex-col antialiased")}>
        <link
          rel="search"
          type="application/opensearchdescription+xml"
          title="BitTerms Search"
          href="/opensearch.xml"
        />
        <JsonLd data={jsonLd} />
        <NextIntlClientProvider locale={resolvedLocale} messages={messages}>
          <GlobalProvider>{props.children}</GlobalProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
