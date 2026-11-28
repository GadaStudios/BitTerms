"use client";

import * as React from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { ABC_FILTERS } from "@/lib/constants";
import { recordSearch } from "@/lib/record-search";
import {
  getExplorerUrlState,
  getServerExplorerUrlState,
  pushExplorerUrl,
  subscribeExplorerUrl,
  syncExplorerUrlFromLocation,
} from "@/lib/explorer-url";
import type { TermListItem, TopTerm } from "@/sanity/lib/types";
import Wrapper from "@/components/wrapper";
import { Button } from "@/components/ui/button";
import { TermItem } from "@/components/term-item";
import {
  ExplorerProvider,
  type ExplorerContextValue,
} from "@/components/explorer-context";
import { SearchComp } from "./search.comp";

/**
 * Reads the URL through `useSearchParams` (inside its own Suspense boundary)
 * and pushes it into the external store. The list itself never suspends, so
 * the full glossary is present in the static HTML.
 */
function SearchParamsBridge() {
  const searchParams = useSearchParams();
  const key = searchParams.toString();

  React.useEffect(() => {
    syncExplorerUrlFromLocation();
  }, [key]);

  return null;
}

type Props = {
  terms: TermListItem[];
  topTerms: TopTerm[];
  children: React.ReactNode;
};

export function TermsExplorer({ terms, topTerms: initialTopTerms, children }: Props) {
  const t = useTranslations("terms");
  const tSearch = useTranslations("search");

  const { term, letter } = React.useSyncExternalStore(
    subscribeExplorerUrl,
    getExplorerUrlState,
    getServerExplorerUrlState,
  );

  const [topTerms, setTopTerms] = React.useState(initialTopTerms);
  const [activeToggle, setActiveToggle] = React.useState<string | null>(null);
  const [speakingId, setSpeakingId] = React.useState<string | null>(null);
  const termsRef = React.useRef<HTMLDivElement | null>(null);

  const deferredTerm = React.useDeferredValue(term);

  const bumpTopTerm = React.useCallback((name: string, slug: string) => {
    setTopTerms((previous) => {
      const normalized = name.toLowerCase();
      const index = previous.findIndex(
        (item) => item.name.toLowerCase() === normalized || item.slug === slug,
      );

      if (index >= 0) {
        const updated = [...previous];
        updated[index] = {
          ...updated[index],
          searchPopularity: updated[index].searchPopularity + 1,
        };
        updated.sort(
          (a, b) =>
            b.searchPopularity - a.searchPopularity ||
            a.name.localeCompare(b.name),
        );
        return updated.slice(0, 3);
      }

      return [
        {
          _id: `temp-${slug}`,
          name,
          slug,
          searchPopularity: 1,
        },
        ...previous,
      ].slice(0, 3);
    });
  }, []);

  const submitTerm = React.useCallback(
    (slug: string, name: string) => {
      pushExplorerUrl({ term: slug, letter: null });
      bumpTopTerm(name, slug);
      recordSearch(name, slug);
    },
    [bumpTopTerm],
  );

  const clearTerm = React.useCallback(() => {
    pushExplorerUrl({ term: "", letter });
  }, [letter]);

  const selectLetter = React.useCallback((next: string | null) => {
    pushExplorerUrl({ term: "", letter: next });
  }, []);

  const contextValue = React.useMemo<ExplorerContextValue>(
    () => ({
      term,
      letter,
      topTerms,
      submitTerm,
      clearTerm,
      setLetter: selectLetter,
    }),
    [term, letter, topTerms, submitTerm, clearTerm, selectLetter],
  );

  const filteredTerms = React.useMemo(() => {
    const needle = deferredTerm.toLowerCase();

    if (needle) {
      return terms.filter(
        (item) =>
          (item.name && item.name.toLowerCase().includes(needle)) ||
          (item.slug && item.slug.toLowerCase() === needle),
      );
    }

    if (letter) {
      if (letter === "#") {
        return terms.filter(
          (item) => item.name && !/^[A-Z]/i.test(item.name[0]),
        );
      }

      return terms.filter(
        (item) => item.name && item.name.toUpperCase().startsWith(letter),
      );
    }

    return terms;
  }, [terms, deferredTerm, letter]);

  const groupedTerms = React.useMemo(() => {
    const groups: Record<string, TermListItem[]> = {};

    for (const item of filteredTerms) {
      const firstChar = item.name ? item.name[0].toUpperCase() : "";
      const key = /^[A-Z]$/.test(firstChar) ? firstChar : "#";
      (groups[key] ??= []).push(item);
    }

    return Object.entries(groups).sort(([a], [b]) =>
      a === "#" ? 1 : b === "#" ? -1 : a.localeCompare(b),
    );
  }, [filteredTerms]);

  React.useEffect(() => {
    if ((term || letter) && termsRef.current) {
      const headerOffset = 280;
      const elementPosition =
        termsRef.current.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  }, [term, letter]);

  const onToggle = React.useCallback((name: string) => {
    setActiveToggle((current) => (current === name ? null : name));
  }, []);

  const onSpeak = React.useCallback((id: string | null) => {
    setSpeakingId(id);
  }, []);

  return (
    <ExplorerProvider value={contextValue}>
      <React.Suspense fallback={null}>
        <SearchParamsBridge />
      </React.Suspense>

      {children}

      <Wrapper
        className={cn(
          "mt-20 flex flex-col md:mt-40 md:max-w-[752px]",
          terms.length === 0 && "min-h-dvh",
        )}
      >
        <SearchComp className="bg-background sticky top-0 z-50" />

        <div className="bg-background sticky top-20 z-50 mt-6 py-2 sm:top-26 md:mt-10">
          <div className="flex w-full flex-wrap justify-center gap-1 whitespace-pre md:gap-2">
            {ABC_FILTERS.map((label) => {
              const displayLabel =
                label === "all"
                  ? t("abc_filters.all")
                  : label === "#"
                    ? t("abc_filters.symbol")
                    : label;
              const isActive =
                label === "all" ? letter === null : letter === label;

              return (
                <Button
                  key={label}
                  onClick={() =>
                    selectLetter(label === "all" ? null : label)
                  }
                  variant={isActive ? "default" : "secondary"}
                  className={cn(
                    "h-[34px] rounded-[12px]! font-mono text-lg sm:h-11 md:text-xl lg:text-2xl",
                    label === "all"
                      ? "w-[55px] md:w-[84px]"
                      : "w-[30px] px-3 sm:px-4 md:px-5",
                  )}
                >
                  <span>{displayLabel}</span>
                </Button>
              );
            })}
          </div>
        </div>

        <div ref={termsRef} className="mt-8 flex w-full flex-col gap-8 md:mt-12">
          {(letter || term) && (
            <p
              className={cn(
                "flex items-center gap-2 text-base font-normal md:text-lg lg:text-xl",
                { "mx-auto": filteredTerms.length === 0 },
              )}
            >
              <span>{t("search_result")}:</span>
              <strong>{filteredTerms.length}</strong>
            </p>
          )}

          {filteredTerms.length === 0 && (
            <Image
              src="/svg/no-result.svg"
              alt={tSearch("no_results")}
              width={350}
              height={394}
              loading="lazy"
              decoding="async"
              className="mx-auto mt-10 h-[296px] w-[263px] object-contain md:mt-5 md:h-[394px] md:w-[350px]"
            />
          )}

          <div className="flex w-full flex-col gap-8 md:gap-12">
            {groupedTerms.map(([letterKey, items]) => (
              <div key={letterKey} className="flex flex-col gap-2">
                <h2 className="py-2 font-sans text-[40px] font-medium md:text-5xl lg:text-[64px]">
                  {letterKey}.
                </h2>
                <ul className="flex flex-col">
                  {items.map((item) => (
                    <TermItem
                      key={item.slug}
                      term={item}
                      isOpen={activeToggle === item.name}
                      isSpeaking={speakingId === item._id}
                      onToggle={onToggle}
                      onSpeak={onSpeak}
                    />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Wrapper>
    </ExplorerProvider>
  );
}
