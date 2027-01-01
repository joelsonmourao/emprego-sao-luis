import type { APIRoute } from "astro";
import { escapeXml } from "@es/seo";
import { listSitemapEntries } from "../lib/sitemaps";
import { listGoogleNewsSitemapArticles } from "../lib/google-news-sitemap";
import { getRuntimeSiteUrl } from "../lib/canonical-url";

export const GET: APIRoute = async () => {
  const siteUrl = getRuntimeSiteUrl();
  const items = await listGoogleNewsSitemapArticles(await listSitemapEntries("news"), siteUrl);
  const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${items.map(({ article }) => `<url><loc>${escapeXml(new URL(`/noticias/${article.slug}`, siteUrl).toString())}</loc><news:news><news:publication><news:name>Empregos São Luís</news:name><news:language>pt</news:language></news:publication><news:publication_date>${article.publishedAt?.toISOString()}</news:publication_date><news:title>${escapeXml(article.title)}</news:title></news:news></url>`).join("")}</urlset>`;
  return new Response(body, { headers: { "content-type": "application/xml; charset=utf-8" } });
};
