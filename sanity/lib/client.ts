import { createClient } from "next-sanity";

import { apiVersion, dataset, projectId } from "../env";

/**
 * Read-only Sanity client.
 *
 * This client is safe to import from build-time code (server components,
 * metadata, sitemap generation). It never carries an auth token.
 */
export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false, // always read fresh content at build time
  perspective: "published",
});
