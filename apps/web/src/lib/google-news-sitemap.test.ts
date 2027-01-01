import { describe, expect, it } from "vitest";
import { eligibleGoogleNewsArticles } from "./google-news-sitemap";

describe("Google News sitemap eligibility", () => {
  const origin = "https://empregossaoluis.com.br";
  const now = new Date("2026-12-29T20:00:00Z");
  const item = (slug: string, date: string | null) => ({ article: { slug, publishedAt: date ? new Date(date) : null } });
  const entries = (...slugs: string[]) => slugs.map(slug => ({ loc: `${origin}/noticias/${slug}` }));
  it("omits empty lists and news not in the indexable inventory", () => {
    const x = [item("recente", "2026-12-29T18:00:00Z")];
    expect(eligibleGoogleNewsArticles(x, [], origin, now)).toEqual([]);
    expect(eligibleGoogleNewsArticles(x, entries("outra"), origin, now)).toEqual([]);
  });
  it("includes only approved news published within the last 48 hours", () => {
    const x = [item("certa", "2026-12-29T18:00:00Z"), item("antiga", "2026-12-26T23:00:00Z"), item("limite", "2026-12-27T20:00:00Z"), item("futura", "2026-12-30T00:00:00Z"), item("sem-data", null), item("noindex", "2026-12-29T18:00:00Z")];
    expect(eligibleGoogleNewsArticles(x, entries("certa", "antiga", "limite", "futura", "sem-data"), origin, now).map(x => x.article.slug)).toEqual(["certa"]);
  });
});
