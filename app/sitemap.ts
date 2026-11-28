import type { MetadataRoute } from "next";
import { getLatestTermUpdate } from "@/sanity/lib/data";
import { siteConfig } from "@/config/site.config";
import { i18n } from "@/i18n/config";

const BUILD_DATE = new Date();

/** One entry per locale for /, /about, /suggest. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url;
  const locales = i18n.locales;

  const newestUpdate = await getLatestTermUpdate().catch(() => null);
  const homeLastModified = newestUpdate ? new Date(newestUpdate) : BUILD_DATE;

  const pages = [
    { path: "", lastModified: homeLastModified, changeFrequency: "weekly" as const, priority: 1 },
    { path: "/about", lastModified: BUILD_DATE, changeFrequency: "monthly" as const, priority: 0.8 },
    { path: "/suggest", lastModified: BUILD_DATE, changeFrequency: "weekly" as const, priority: 0.9 },
  ];

  const urlset: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const page of pages) {
      const url = `${baseUrl}/${locale}${page.path}`;
      urlset.push({
        url,
        lastModified: page.lastModified,
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${baseUrl}/${l}${page.path}`]),
          ),
        },
      });
    }
  }

  return urlset;
}
