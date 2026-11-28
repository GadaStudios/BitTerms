import Image from "next/image";
import { NextIntlClientProvider } from "next-intl";

import "@/app/globals.css";
import { fontVariable } from "@/lib/fonts";
import { Link } from "@/i18n/routing";
import Wrapper from "@/components/wrapper";
import { Header } from "@/components/header";
import { buttonVariants } from "@/components/ui/button";
import en from "@/messages/en.json";

/**
 * Fallback for URLs that do not match any route (and therefore have no locale
 * segment). Localized 404s use `app/(site)/[locale]/not-found.tsx` instead.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className={fontVariable("flex flex-1 flex-col antialiased")}>
        <NextIntlClientProvider
          locale="en"
          messages={{ navigation: en.navigation }}
        >
          <div className="bg-foreground text-background h-screen">
            <Header />

            <Wrapper className="size-full md:max-w-[806px]">
              <div className="flex h-full flex-col items-center justify-center gap-4">
                <Image
                  src="/svg/not-found.svg"
                  alt={en.not_found.image_alt}
                  width={806}
                  height={485}
                  decoding="async"
                  className="w-[90%] object-contain sm:w-full"
                />

                <div className="flex w-full flex-col items-center gap-2 sm:flex-row sm:gap-4 md:gap-8">
                  <p className="font-mono text-6xl md:text-7xl lg:text-[80px]">
                    {en.not_found.title}
                  </p>
                  <Link
                    href="/"
                    className={buttonVariants({
                      size: "lg",
                      className: "sm:flex-1",
                    })}
                  >
                    <span>{en.not_found.back_to_home}</span>
                  </Link>
                </div>
              </div>
            </Wrapper>
          </div>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
