/**
 * Covers generated with the article's title over a template add no
 * information. Keep the files and scheduling records, not the article image.
 * The owned static catalogues carry their article slug in the asset path.
 */
const nonVacancyIllustrations = new Set([
  "vagas-estoque-logistica-sao-luis",
  "vagas-hotelaria-temporada-sao-luis",
  "vagas-call-center-sao-luis",
  "vaga-recepcionista-clinica-sao-luis",
  "vaga-sazonal-comercio-sao-luis"
]);

export function shouldHideEditorialImage(slug: string, url?: string | null): boolean {
  if (!url) return false;
  let parsed: URL;
  try {
    parsed = new URL(url, "https://empregossaoluis.com.br");
  } catch {
    return true;
  }
  if (!["https:", "http:"].includes(parsed.protocol)) return true;
  if (!["empregossaoluis.com.br", "www.empregossaoluis.com.br"].includes(parsed.hostname)) return false;
  const path = parsed.pathname;
  if (path.startsWith("/covers/auto-editorial/")) return true;
  const original = /^\/covers\/(?:sl-local|adsense-quality)\/([a-z0-9-]+)\.webp$/.exec(path);
  if (!original) return false;
  if (original[1] !== slug) return true;
  // Each of these illustrations reads “VAGA LOCAL”; the matching public
  // article is guidance, without an open position or application channel.
  return path.startsWith("/covers/sl-local/") && nonVacancyIllustrations.has(slug);
}

type ImageFields = {
  slug: string;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  coverImageCaption: string | null;
  coverImageCredit: string | null;
  coverImageWidth: number | null;
  coverImageHeight: number | null;
  coverImageVariants?: unknown;
  ogImageUrl: string | null;
};

export function presentEditorialImages<T extends ImageFields>(article: T) {
  if (!shouldHideEditorialImage(article.slug, article.coverImageUrl)) {
    if (shouldHideEditorialImage(article.slug, article.ogImageUrl)) return { ...article, ogImageUrl: null };
    return article;
  }
  return {
    ...article,
    coverImageUrl: null,
    coverImageAlt: null,
    coverImageCaption: null,
    coverImageCredit: null,
    coverImageWidth: null,
    coverImageHeight: null,
    coverImageVariants: null,
    ogImageUrl: null,
  };
}
