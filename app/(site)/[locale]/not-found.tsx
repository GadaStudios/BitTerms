import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { Link } from "@/i18n/routing";
import Wrapper from "@/components/wrapper";
import { Header } from "@/components/header";
import { buttonVariants } from "@/components/ui/button";

/**
 * 404 for a known locale. It renders inside `[locale]/layout.tsx`, which already
 * provides `<html>`/`<body>`, so this only renders the page content.
 */
export default async function NotFound() {
  const lang = await getLocale();
  const t = await getTranslations({ locale: lang, namespace: "not_found" });

  return (
    <div className="bg-foreground text-background h-screen">
      <Header />

      <Wrapper className="size-full md:max-w-[806px]">
        <div className="flex h-full flex-col items-center justify-center gap-4">
          <Image
            src="/svg/not-found.svg"
            alt={t("image_alt")}
            width={806}
            height={485}
            decoding="async"
            className="w-[90%] object-contain sm:w-full"
          />

          <div className="flex w-full flex-col items-center gap-2 sm:flex-row sm:gap-4 md:gap-8">
            <p className="font-mono text-6xl md:text-7xl lg:text-[80px]">
              {t("title")}
            </p>
            <Link
              href="/"
              className={buttonVariants({
                size: "lg",
                className: "sm:flex-1",
              })}
            >
              <span>{t("back_to_home")}</span>
            </Link>
          </div>
        </div>
      </Wrapper>
    </div>
  );
}
