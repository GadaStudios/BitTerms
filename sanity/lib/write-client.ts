import "server-only";

import { createClient } from "next-sanity";

import { apiVersion, dataset, projectId } from "../env";

/**
 * Write-capable Sanity client.
 *
 * Guarded by `server-only` so a client component can never accidentally bundle
 * it (and the write token) into the browser bundle.
 */
export const writeClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token: process.env.SANITY_WRITE_TOKEN,
});
