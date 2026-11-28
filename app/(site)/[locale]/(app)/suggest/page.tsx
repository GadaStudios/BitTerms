import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/i18n/config";
import { buildPageMetadata } from "@/lib/seo";
import { getRecentTerms } from "@/sanity/lib/data";
import { HeroComp } from "./_components/hero.comp";
import { RecentlyAddedComp } from "./_components/recent.comp";
import { FormComp } from "./_components/form.comp";

type PageProps = { params: Promise<{ locale: string }> };

export const dynamic = "error";

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const resolvedLocale = locale as Locale;
  const t = await getTranslations({ locale: resolvedLocale, namespace: "metadata.suggest" });

  return buildPageMetadata({
    locale: resolvedLocale,
    path: "/suggest",
    title: t("title"),
    description: t("description"),
    keywords: t.raw("keywords"),
  });
}

export default async function Suggest(props: PageProps) {
  const { locale } = await props.params;
  const resolvedLocale = locale as Locale;
  setRequestLocale(resolvedLocale);

  const recentTerms = await getRecentTerms(resolvedLocale, 3);

  return (
    <div className="flex flex-1 flex-col overflow-x-clip">
      <HeroComp />
      <RecentlyAddedComp terms={recentTerms} />
      <FormComp />
    </div>
  );
}
