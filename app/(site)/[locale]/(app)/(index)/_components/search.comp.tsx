"use client";

import React from "react";
import { useForm, useWatch } from "react-hook-form";
import { IoClose } from "react-icons/io5";
import { FiSearch } from "react-icons/fi";
import { m } from "motion/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";

import { cn, slugify } from "@/lib/utils";
import { useScrollThreshold } from "@/lib/use-scroll-threshold";
import { badgeVariants } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SearchFilterProps, searchFilterSchema } from "@/lib/validators";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { useExplorer } from "@/components/explorer-context";

interface Props {
  reverse?: boolean;
  className?: string;
}

export const SearchComp: React.FC<Props> = ({ reverse, className }) => {
  const t = useTranslations("search");
  const tCommon = useTranslations("common");
  const id = React.useId();
  const { topTerms, submitTerm, clearTerm, term } = useExplorer();
  const pastThreshold = useScrollThreshold(800);

  const form = useForm<SearchFilterProps>({
    resolver: zodResolver(searchFilterSchema),
    defaultValues: { term: "" },
  });

  const value = useWatch({ control: form.control, name: "term" });

  // Keep both search bars in sync with the URL-backed state.
  React.useEffect(() => {
    form.setValue("term", term);
  }, [form, term]);

  function handleBadgeClick(tag: { name: string; slug: string }) {
    form.setValue("term", tag.name);
    submitTerm(tag.slug, tag.name);
  }

  function handleReset() {
    form.reset({ term: "" });
    clearTerm();
  }

  function onSubmit(data: SearchFilterProps) {
    const normalized = (data.term || "").trim();
    if (!normalized) return;

    submitTerm(slugify(normalized), normalized);
  }

  const target = reverse
    ? pastThreshold
      ? { y: 100, opacity: 0, pointerEvents: "none" as const }
      : { y: 0, opacity: 1, pointerEvents: "auto" as const }
    : pastThreshold
      ? { y: 0, opacity: 1, pointerEvents: "auto" as const }
      : { y: -100, opacity: 0, pointerEvents: "none" as const };

  return (
    <React.Fragment>
      <Form {...form}>
        <m.form
          animate={target}
          initial={{
            y: reverse ? 0 : 100,
            opacity: reverse ? 1 : 0,
            pointerEvents: reverse ? "auto" : "none",
          }}
          transition={{ duration: 0.25 }}
          onSubmit={form.handleSubmit(onSubmit)}
          className={cn("w-full py-4", className)}
        >
          <div className="mx-auto w-full max-w-[702px]">
            <FormField
              control={form.control}
              name="term"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div
                      id={id}
                      className="border-primary relative flex h-14 items-center rounded-full border p-1.5 transition-all duration-300 sm:h-16 md:h-[76px]"
                    >
                      <span className="pl-4 sm:pl-6">
                        {(value?.trim()?.length ?? 0) > 0 ? (
                          <button
                            type="button"
                            onClick={handleReset}
                            aria-label={tCommon("clear_search")}
                            className="flex cursor-pointer items-center border-0 bg-transparent p-0"
                          >
                            <IoClose className="size-5 text-[#8E8E8E] md:size-6" />
                          </button>
                        ) : (
                          <FiSearch className="size-5 text-[#8E8E8E] md:size-6" />
                        )}
                      </span>

                      <Input
                        type="text"
                        autoComplete="off"
                        className="h-full! rounded-full border-transparent bg-transparent px-4! shadow-none placeholder:text-[#B4B4B4] focus-visible:border-transparent focus-visible:ring-0 md:text-lg"
                        placeholder={t("placeholder")}
                        {...field}
                      />
                      <Button
                        type="submit"
                        disabled={
                          !form.formState.isValid || form.formState.isSubmitting
                        }
                        className="h-full! md:px-8!"
                      >
                        <span className="text-sm sm:text-base">
                          {t("search_button")}
                        </span>
                      </Button>
                    </div>
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </m.form>
      </Form>

      <m.div
        animate={target}
        initial={{
          y: reverse ? 0 : 100,
          opacity: reverse ? 1 : 0,
          pointerEvents: reverse ? "auto" : "none",
        }}
        transition={{ duration: 0.25 }}
        className="mx-auto flex flex-row flex-wrap items-center justify-center gap-2 sm:items-start md:gap-3"
      >
        <p className="mt-1 text-sm font-normal sm:text-base">
          {topTerms.length > 0 ? t("top_searched") : ""}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-1">
          {topTerms.map((tag) => (
            <button
              key={tag.slug}
              type="button"
              onClick={() => handleBadgeClick(tag)}
              className={cn(
                badgeVariants({ variant: "default" }),
                "bg-primary/80 cursor-pointer px-2 py-1 text-xs font-normal text-white sm:px-4 sm:text-sm",
              )}
            >
              {tag.name}
            </button>
          ))}
        </div>
      </m.div>
    </React.Fragment>
  );
};
