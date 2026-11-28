import createImageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";

import { dataset, projectId } from "../env";

// https://www.sanity.io/docs/image-url
const builder = createImageUrlBuilder({ projectId, dataset });

export const urlFor = (source: SanityImageSource) => builder.image(source);

/**
 * Builds a Sanity CDN URL sized for the rendered box (2x for retina).
 * Non-Sanity sources (local fallbacks) are returned untouched.
 */
export function getIllustrationUrl(
  source: string | null | undefined,
  width: number,
): string | null {
  if (!source) return null;
  if (!source.includes("cdn.sanity.io")) return source;

  return urlFor(source)
    .width(width)
    .height(width)
    .fit("max")
    .auto("format")
    .url();
}
