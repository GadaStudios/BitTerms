"use client";

import React from "react";
import NextJSTopLoader from "nextjs-toploader";
import { LazyMotion, domAnimation } from "motion/react";

import { Toaster } from "./ui/sonner";
import { ScrollToTop } from "./scroll";

/**
 * Global, locale-agnostic UI chrome. The glossary data is loaded on the server
 * at build time, so this provider no longer fetches or stores terms.
 */
function GlobalProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <NextJSTopLoader
        showSpinner={false}
        showForHashAnchor
        color="var(--primary)"
      />
      <Toaster richColors />
      {children}
      <ScrollToTop />
    </LazyMotion>
  );
}

export { GlobalProvider };
