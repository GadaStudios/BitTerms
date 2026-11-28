import { defineQuery } from "next-sanity";

/**
 * Shared filters. Content is only public when approved and either localized
 * for the requested language or untagged English content.
 */
const PUBLIC_TERM_FILTER = `_type == "term" && approved == true && (language == $lang || (!defined(language) && $lang == "en"))`;

const TERM_LIST_FIELDS = `
  _id,
  name,
  "slug": slug.current,
  definition,
  technicalDefinition,
  "illustration": illustration.asset->url,
  "audio": audio.asset->url,
  "searchPopularity": coalesce(searchPopularity, 0)
`;

export const QUERY_TERMS = defineQuery(`
  *[${PUBLIC_TERM_FILTER}] | order(name asc) {${TERM_LIST_FIELDS}}
`);

export const QUERY_TOP_TERMS = defineQuery(`
  *[${PUBLIC_TERM_FILTER}]
    | order(coalesce(searchPopularity, 0) desc, name asc)[0...$limit]{
      _id,
      name,
      "slug": slug.current,
      "searchPopularity": coalesce(searchPopularity, 0)
    }
`);

export const QUERY_RECENT_TERMS = defineQuery(`
  *[${PUBLIC_TERM_FILTER}]
    | order(_createdAt desc)[0...$limit]{
      _id,
      name,
      "slug": slug.current
    }
`);

export const QUERY_LATEST_TERM_UPDATE = defineQuery(`
  *[_type == "term"] | order(_updatedAt desc)[0]._updatedAt
`);

/** Used by /api/search to resolve both counters in a single round trip. */
export const QUERY_SEARCH_TARGETS = defineQuery(`{
  "searchTerm": *[
    _type == "searchTerm" &&
    (lower(term) == $term || (defined(slug) && slug == $slug))
  ][0]{ _id },
  "term": *[
    _type == "term" &&
    (lower(name) == $term || (defined(slug.current) && slug.current == $slug))
  ][0]{ _id }
}`);
