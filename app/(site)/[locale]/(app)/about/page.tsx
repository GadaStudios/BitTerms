import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/i18n/config";
import { buildPageMetadata } from "@/lib/seo";
import { IntroComp } from "./_components/intro.comp";
import { ProcessComp } from "./_components/process.comp";
import { SupportComp } from "./_components/support.comp";
import { GuidelineComp } from "./_components/guideline.comp";

type PageProps = { params: Promise<{ locale: string }> };

export const dynamic = "error";

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const resolvedLocale = locale as Locale;
  const t = await getTranslations({ locale: resolvedLocale, namespace: "metadata.about" });

  return buildPageMetadata({
    locale: resolvedLocale,
    path: "/about",
    title: t("title"),
    description: t("description"),
    keywords: t.raw("keywords"),
  });
}

export default async function AboutPage(props: PageProps) {
  const { locale } = await props.params;
  const resolvedLocale = locale as Locale;
  setRequestLocale(resolvedLocale);

  return (
    <div className="flex flex-1 flex-col gap-24 overflow-x-clip pt-[152px] pb-24 md:gap-[152px] lg:pt-48">
      <IntroComp />
      <SupportComp />
      <ProcessComp />
      <GuidelineComp />
    </div>
  );
}
