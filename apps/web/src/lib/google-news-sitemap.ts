import type { SitemapEntry } from "@es/seo";
import { listPublishedArticles } from "./articles";

export const GOOGLE_NEWS_WINDOW_MS = 2 * 86400000;

// Use the same indexable news set as the ordinary sitemap. Never rewrite dates
// or include an article that is absent from the approved editorial inventory.
export function eligibleGoogleNewsArticles<T extends { article: { slug: string; publishedAt: Date | null } }>(
  items: T[],
  indexableEntries: SitemapEntry[],
  siteUrl: string | URL,
  now = new Date()
): T[] {
  const allowed = new Set(indexableEntries.map(({ loc }) => loc));
  const end = now.getTime();
  const start = end - GOOGLE_NEWS_WINDOW_MS;
  return items.filter(({ article }) => {
    const publishedAt = article.publishedAt?.getTime();
    return publishedAt !== undefined && publishedAt > start && publishedAt <= end &&
      allowed.has(new URL(`/noticias/${article.slug}`, siteUrl).toString());
  });
}

export async function listGoogleNewsSitemapArticles(
  indexableEntries: SitemapEntry[],
  siteUrl: string | URL,
  now = new Date()
) {
  if (!indexableEntries.length) return [];
  const items = await listPublishedArticles(1000, new Date(now.getTime() - GOOGLE_NEWS_WINDOW_MS), "NEWS");
  return eligibleGoogleNewsArticles(items, indexableEntries, siteUrl, now);
}
