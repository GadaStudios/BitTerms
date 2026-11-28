"use client";

import React from "react";
import { useTranslations } from "next-intl";

import type { RecentTerm } from "@/sanity/lib/types";
import { Link } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { recordSearch } from "@/lib/record-search";
import Wrapper from "@/components/wrapper";
import { badgeVariants } from "@/components/ui/badge";

export const RecentlyAddedComp = ({ terms }: { terms: RecentTerm[] }) => {
  const t = useTranslations("search");

  if (!terms.length) return null;

  return (
    <Wrapper className="mt-6 flex flex-col items-center justify-center gap-2 sm:mt-10 sm:flex-row sm:flex-wrap md:mt-14 md:gap-3">
      <p className="text-sm font-normal sm:text-base">{t("recent")}</p>
      <div className="flex items-center gap-1">
        {terms.map((tag) => (
          <Link
            key={tag.slug}
            href={{ pathname: "/", query: { term: tag.slug } }}
            onClick={() => recordSearch(tag.name, tag.slug)}
            className={cn(
              badgeVariants({ variant: "default" }),
              "text-foreground cursor-pointer bg-[#F9FDE5] px-2 py-1 text-xs font-normal sm:px-4 sm:text-sm",
            )}
          >
            {tag.name}
          </Link>
        ))}
      </div>
    </Wrapper>
  );
};
