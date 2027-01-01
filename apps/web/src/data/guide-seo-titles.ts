// Reviewed, concise metadata for the public guides audited on 2026-12-27.
const reviewedGuideTitles = new Map<string, string>([
  ["auxiliar-para-conferencia-evidencias-entrevista", "Entrevista para conferente: como mostrar sua experiência"],
  ["oferta-emprego-escala-incompleta-provas", "Oferta de emprego sem escala definida: o que guardar"],
  ["conferencia-mercadorias-perguntas-antes-aceitar", "Conferente de mercadorias: o que perguntar antes de aceitar"],
  ["golpe-vaga-emprego-sao-luis", "Golpe de vaga em São Luís: como evitar e denunciar"]
]);

export function resolveGuideSeoTitle(slug: string, seoTitle: string | null | undefined, headline: string): string {
  return reviewedGuideTitles.get(slug) ?? (seoTitle || headline);
}
