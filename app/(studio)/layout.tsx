import React from "react";
import type { Metadata } from "next";

import "@/app/globals.css";
import { fontVariable } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "BitTerms Studio",
  robots: { index: false, follow: false },
};

export default function StudioRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={fontVariable("flex flex-1 flex-col antialiased")}>
        {children}
      </body>
    </html>
  );
}
