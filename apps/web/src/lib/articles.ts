import { and, count, desc, eq, gt, ilike, inArray, isNull, like, lte, notInArray, or, type SQL } from "drizzle-orm";
import { articles, authors, createPublicDatabase } from "@es/db";
import { presentEditorialImages } from "./public-editorial-images";
import { slLocalSlugMap } from "../data/sl-local-slug-map";
import { guidesPendingReview, newsPendingFactCheck } from "../data/editorial-review-pending";
import { getEditorialContentOverride } from "../data/editorial-content-overrides";
import { getNewsEditorialOverride } from "../data/news-editorial-content-overrides";
import {
  EDITORIAL_BLOG_THEMES,
  resolveEditorialBlogTheme,
  type EditorialBlogTheme
} from "./portal-modes";

type ArticleType = "NEWS" | "GUIDE" | "DATA_REPORT";

export function articlePublicPath(type: ArticleType | string, slug: string) {
  return type === "NEWS" ? `/noticias/${slug}` : `/blog/${slug}`;
}

/** Resolve slug legado sl-local-* → slug SEO atual. */
export function resolveSlLocalSeoSlug(slug: string): string | null {
  const exact = slLocalSlugMap.exact[slug as keyof typeof slLocalSlugMap.exact];
  if (exact) return exact;
  const match = String(slug).match(/^sl-local-(\d+)-/i);
  const num = match?.[1];
  if (!num) return null;
  const padded = num.padStart(2, "0");
  const byNumber = slLocalSlugMap.byNumber as Record<string, string>;
  return byNumber[num] || byNumber[padded] || null;
}

function publishedWhere(now: Date, since?: Date, type?: ArticleType | ArticleType[], theme?: EditorialBlogTheme | null) {
  const themeFilter = theme
    ? or(
        ilike(articles.title, `%${EDITORIAL_BLOG_THEMES[theme].query}%`),
        ilike(articles.slug, `%${theme.replace(/-/g, "%")}%`),
        ilike(articles.primaryKeyword, `%${EDITORIAL_BLOG_THEMES[theme].query}%`),
        ilike(articles.excerpt, `%${EDITORIAL_BLOG_THEMES[theme].query}%`)
      )
    : undefined;
  return and(
    eq(articles.status, "PUBLISHED"),
    lte(articles.publishedAt, now),
    or(isNull(articles.expiresAt), gt(articles.expiresAt, now)),
    since ? gt(articles.publishedAt, since) : undefined,
    Array.isArray(type) ? inArray(articles.type, type) : type ? eq(articles.type, type) : undefined,
    themeFilter
  );
}

export async function listPublishedArticles(limit = 50, since?: Date, type?: ArticleType | ArticleType[]) {
  if (!process.env.DATABASE_URL) return [];
  const connection = createPublicDatabase(process.env.DATABASE_URL);
  const now = new Date();
  try {
    const items = await connection.db
      .select({ article: articles, authorName: authors.name })
      .from(articles)
      .innerJoin(authors, eq(articles.authorId, authors.id))
      .where(publishedWhere(now, since, type))
      .orderBy(desc(articles.publishedAt))
      .limit(limit);
    return items.map((item) => ({ ...item, article: presentEditorialImages(item.article) }));
  } catch (error) {
    console.error("[articles.listPublishedArticles]", error instanceof Error ? error.message : error);
    return [];
  } finally {
    await connection.close();
  }
}

export async function listPublishedArticlesPage(
  page = 1,
  pageSize = 12,
  type?: ArticleType | ArticleType[],
  themeRaw?: string | null,
  qualityReviewedOnly = false
): Promise<{
  items: Awaited<ReturnType<typeof listPublishedArticles>>;
  total: number;
  page: number;
  pages: number;
  theme: EditorialBlogTheme | null;
}> {
  const safePage = Math.max(1, page);
  const safeSize = Math.min(48, Math.max(1, pageSize));
  const theme = resolveEditorialBlogTheme(themeRaw);
  if (!process.env.DATABASE_URL) return { items: [], total: 0, page: 1, pages: 1, theme };
  const connection = createPublicDatabase(process.env.DATABASE_URL);
  const now = new Date();
  try {
    // Apenas listagens públicas: artigos ainda em revisão continuam acessíveis por URL,
    // porém não compõem a vitrine e a paginação de conteúdo aprovado.
    const pendingSlugs = qualityReviewedOnly
      ? [
          ...[...guidesPendingReview].filter((slug) => !getEditorialContentOverride(slug)),
          ...[...newsPendingFactCheck].filter((slug) => !getNewsEditorialOverride(slug))
        ]
      : [];
    const where = and(
      publishedWhere(now, undefined, type, theme),
      pendingSlugs.length ? notInArray(articles.slug, pendingSlugs) : undefined
    ) as SQL;
    const [totalRow] = await connection.db.select({ value: count() }).from(articles).where(where);
    const total = Number(totalRow?.value ?? 0);
    const pages = Math.max(1, Math.ceil(total / safeSize));
    const current = Math.min(safePage, pages);
    const items = await connection.db
      .select({ article: articles, authorName: authors.name })
      .from(articles)
      .innerJoin(authors, eq(articles.authorId, authors.id))
      .where(where)
      .orderBy(desc(articles.publishedAt))
      .limit(safeSize)
      .offset((current - 1) * safeSize);
    return { items: items.map((item) => ({ ...item, article: presentEditorialImages(item.article) })), total, page: current, pages, theme };
  } catch (error) {
    console.error("[articles.listPublishedArticlesPage]", error instanceof Error ? error.message : error);
    return { items: [], total: 0, page: 1, pages: 1, theme };
  } finally {
    await connection.close();
  }
}

export async function findPublishedArticle(slug: string, type?: ArticleType | ArticleType[]) {
  if (!process.env.DATABASE_URL) return null;
  const connection = createPublicDatabase(process.env.DATABASE_URL);
  const now = new Date();
  try {
    const [result] = await connection.db
      .select({ article: articles, authorName: authors.name })
      .from(articles)
      .innerJoin(authors, eq(articles.authorId, authors.id))
      .where(
        and(
          eq(articles.slug, slug),
          eq(articles.status, "PUBLISHED"),
          lte(articles.publishedAt, now),
          or(isNull(articles.expiresAt), gt(articles.expiresAt, now)),
          Array.isArray(type) ? inArray(articles.type, type) : type ? eq(articles.type, type) : undefined
        )
      )
      .limit(1);
    return result ? { ...result, article: presentEditorialImages(result.article) } : null;
  } catch (error) {
    console.error("[articles.findPublishedArticle]", error instanceof Error ? error.message : error);
    return null;
  } finally {
    await connection.close();
  }
}

/** SEO: slug antigo sl-local-* → artigo com slug SEO atual. */
export async function findPublishedSlLocalByNumber(slug: string, type?: ArticleType | ArticleType[]) {
  const seo = resolveSlLocalSeoSlug(slug);
  if (seo && seo !== slug) {
    const bySeo = await findPublishedArticle(seo, type);
    if (bySeo) return bySeo;
  }
  const match = String(slug).match(/^sl-local-(\d+)-/i);
  if (!match || !process.env.DATABASE_URL) return null;
  const prefix = `sl-local-${match[1]}-`;
  const connection = createPublicDatabase(process.env.DATABASE_URL);
  const now = new Date();
  try {
    const [result] = await connection.db
      .select({ article: articles, authorName: authors.name })
      .from(articles)
      .innerJoin(authors, eq(articles.authorId, authors.id))
      .where(and(publishedWhere(now, undefined, type), like(articles.slug, `${prefix}%`)))
      .orderBy(desc(articles.updatedAt))
      .limit(1);
    if (!result || result.article.slug === slug) return null;
    return { ...result, article: presentEditorialImages(result.article) };
  } catch (error) {
    console.error("[articles.findPublishedSlLocalByNumber]", error instanceof Error ? error.message : error);
    return null;
  } finally {
    await connection.close();
  }
}
