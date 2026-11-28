import React from "react";
import { Analytics } from "@vercel/analytics/next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { routing } from "@/i18n/routing";
import type { Locale } from "@/i18n/config";

export default async function RoutesLayout(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;

  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  setRequestLocale(locale as Locale);

  return (
    <>
      <Header />
      <main className="flex-1">{props.children}</main>
      <Footer />
      <Analytics />
    </>
  );
}
