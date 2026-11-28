"use client";

import React from "react";
import Image from "next/image";
import { m, AnimatePresence } from "motion/react";
import { HiOutlineSpeakerWave, HiOutlineSpeakerXMark } from "react-icons/hi2";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { getIllustrationUrl } from "@/sanity/lib/image";
import type { TermListItem } from "@/sanity/lib/types";
import { Button } from "@/components/ui/button";

interface Props {
  term: TermListItem;
  isOpen: boolean;
  isSpeaking: boolean;
  onToggle: (name: string) => void;
  onSpeak: (id: string | null) => void;
}

const TermItem = React.memo(function TermItem({
  term,
  isOpen,
  isSpeaking,
  onToggle,
  onSpeak,
}: Props) {
  const t = useTranslations("terms");
  const tCommon = useTranslations("common");

  const handlePlaySound = async () => {
    const audioSrc = term.audio;
    if (!audioSrc || typeof window === "undefined") return;

    try {
      const audio = new Audio(audioSrc);
      audio.preload = "none";
      onSpeak(term._id);

      audio.onended = () => onSpeak(null);
      audio.onerror = () => onSpeak(null);

      await audio.play();
    } catch {
      onSpeak(null);
    }
  };

  const illustration =
    getIllustrationUrl(term.illustration, 320) ?? "/svg/logo.svg";

  return (
    <li className="term-row flex justify-between gap-6 border-b py-8 first-of-type:border-t last-of-type:border-b-0">
      <div className="flex w-full flex-col gap-6">
        <div className="flex w-full flex-row items-start gap-6 md:gap-8 lg:gap-16">
          <div className="flex flex-1 flex-col gap-4">
            <div className="flex items-center gap-4">
              <h3
                className={cn(
                  "font-sans text-lg font-medium md:text-xl lg:text-2xl",
                  {
                    "animate-pulse": isSpeaking,
                  },
                )}
              >
                {term.name}
              </h3>
              <Button
                size="icon"
                onClick={handlePlaySound}
                disabled={isSpeaking || !term.audio}
                variant={isSpeaking ? "outline" : "outline2"}
                aria-label={tCommon("play_audio")}
              >
                {term.audio ? (
                  <HiOutlineSpeakerWave className="size-5" />
                ) : (
                  <HiOutlineSpeakerXMark className="size-5" />
                )}
              </Button>
            </div>

            <p className="text-base font-normal md:text-lg lg:text-xl">
              {term.definition ?? term.technicalDefinition}
            </p>

            {!isOpen && (
              <button
                type="button"
                onClick={() => term.name && onToggle(term.name)}
                className="text-primary w-max cursor-pointer bg-transparent p-0 text-left text-base font-medium italic"
              >
                {t("see_technical")}
              </button>
            )}
          </div>

          {/* IMAGE with bounce effect */}
          <m.div
            animate={{
              scale: isOpen ? 1.2 : 1,
            }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 15,
            }}
            className="ml-auto size-[92px] origin-top-right md:size-40"
          >
            <Image
              src={illustration}
              alt={tCommon("term_illustration", { term: term.name ?? "" })}
              width={320}
              height={320}
              loading="lazy"
              decoding="async"
              sizes="(min-width: 768px) 160px, 92px"
              unoptimized
              className="size-full object-contain"
            />
          </m.div>
        </div>

        <AnimatePresence initial={false}>
          {term.definition && isOpen && (
            <m.div
              key="definition"
              initial={{
                height: 0,
                opacity: 0,
              }}
              animate={{
                height: "auto",
                opacity: 1,
                transition: {
                  type: "spring",
                  stiffness: 300,
                  damping: 24,
                },
              }}
              transition={{
                ease: "easeOut",
              }}
              exit={{ height: 0, opacity: 0 }}
              className="flex flex-col gap-4 overflow-hidden md:gap-6"
            >
              <div className="flex flex-col gap-2 md:gap-4">
                <p className="text-base font-medium italic md:text-lg lg:text-xl">
                  {t("technical")}
                </p>

                <div className="text-base font-normal md:text-lg lg:text-xl">
                  {term.technicalDefinition}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggle(term.name ?? "")}
                className="text-primary w-max cursor-pointer bg-transparent p-0 text-left text-base font-medium italic"
              >
                {t("see_less")}
              </button>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </li>
  );
});

export { TermItem };
