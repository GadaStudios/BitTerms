"use client";

import React from "react";

export type ExplorerTopTerm = {
  _id: string;
  name: string;
  slug: string;
  searchPopularity: number;
};

export type ExplorerContextValue = {
  term: string;
  letter: string | null;
  topTerms: ExplorerTopTerm[];
  submitTerm: (slug: string, name: string) => void;
  clearTerm: () => void;
  setLetter: (letter: string | null) => void;
};

const ExplorerContext = React.createContext<ExplorerContextValue | undefined>(
  undefined,
);

export function ExplorerProvider({
  value,
  children,
}: {
  value: ExplorerContextValue;
  children: React.ReactNode;
}) {
  return (
    <ExplorerContext.Provider value={value}>
      {children}
    </ExplorerContext.Provider>
  );
}

export function useExplorer() {
  const context = React.useContext(ExplorerContext);

  if (!context) {
    throw new Error("useExplorer must be used within an ExplorerProvider");
  }

  return context;
}
