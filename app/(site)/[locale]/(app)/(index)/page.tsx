import React from "react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { getTerms, getTopTerms } from "@/sanity/lib/data";
import { buildPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site.config";
import type { Locale } from "@/i18n/config";
import { JsonLd } from "@/components/structured-data";
import { HeroComp } from "./_components/hero.comp";
import { TermsExplorer } from "./_components/terms.comp";

type PageProps = { params: Promise<{ locale: string }> };

// Fails the build if anything reintroduces dynamic rendering on this page.
export const dynamic = "error";

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const resolvedLocale = locale as Locale;
  const t = await getTranslations({ locale: resolvedLocale, namespace: "metadata" });

  return buildPageMetadata({
    locale: resolvedLocale,
    title: t("title"),
    description: t("description"),
    keywords: t.raw("keywords"),
  });
}

export default async function Home(props: PageProps) {
  const { locale } = await props.params;
  const resolvedLocale = locale as Locale;
  setRequestLocale(resolvedLocale);

  const [terms, topTerms, t] = await Promise.all([
    getTerms(resolvedLocale),
    getTopTerms(resolvedLocale, 3),
    getTranslations({ locale: resolvedLocale, namespace: "metadata" }),
  ]);

  const definedTermSet = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    name: t("title"),
    url: `${siteConfig.url}/${locale}`,
    inLanguage: locale === "en" ? "en-US" : locale,
    hasDefinedTerm: terms
      .filter((term) => term.name && term.slug)
      .map((term) => ({
        "@type": "DefinedTerm",
        name: term.name,
        description: term.definition ?? term.technicalDefinition ?? undefined,
        url: `${siteConfig.url}/${locale}?term=${encodeURIComponent(term.slug!)}`,
      })),
  };

  return (
    <div className="relative flex flex-1 flex-col overflow-x-clip">
      <TermsExplorer terms={terms} topTerms={topTerms}>
        <HeroComp />
      </TermsExplorer>
      <JsonLd data={definedTermSet} />
    </div>
  );
}
