import "server-only";

import { cache } from "react";

import type { Locale } from "@/i18n/config";
import { client } from "./client";
import {
  QUERY_LATEST_TERM_UPDATE,
  QUERY_RECENT_TERMS,
  QUERY_TERMS,
  QUERY_TOP_TERMS,
} from "./queries";
import type { RecentTerm, TermListItem, TopTerm } from "./types";

export type { RecentTerm, TermListItem, TopTerm } from "./types";

/**
 * All build-time reads live here. `React.cache` dedupes calls inside a single
 * render pass, and because nothing opts into revalidation these pages stay
 * fully static: Sanity is only read during `next build`.
 */
export const getTerms = cache(
  async (locale: Locale): Promise<TermListItem[]> =>
    client.fetch<TermListItem[]>(QUERY_TERMS, { lang: locale }),
);

export const getTopTerms = cache(
  async (locale: Locale, limit = 3): Promise<TopTerm[]> =>
    client.fetch<TopTerm[]>(QUERY_TOP_TERMS, { lang: locale, limit }),
);

export const getRecentTerms = cache(
  async (locale: Locale, limit = 3): Promise<RecentTerm[]> =>
    client.fetch<RecentTerm[]>(QUERY_RECENT_TERMS, { lang: locale, limit }),
);

export const getLatestTermUpdate = cache(
  async (): Promise<string | null> =>
    client.fetch<string | null>(QUERY_LATEST_TERM_UPDATE),
);
