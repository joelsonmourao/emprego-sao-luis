import { describe, expect, it } from "vitest";
import { resolveGuideSeoTitle } from "./guide-seo-titles";

describe("reviewed guide SEO titles", () => {
  it.each([
    ["auxiliar-para-conferencia-evidencias-entrevista", "Entrevista para conferente: como mostrar sua experiência"],
    ["oferta-emprego-escala-incompleta-provas", "Oferta de emprego sem escala definida: o que guardar"],
    ["conferencia-mercadorias-perguntas-antes-aceitar", "Conferente de mercadorias: o que perguntar antes de aceitar"],
    ["golpe-vaga-emprego-sao-luis", "Golpe de vaga em São Luís: como evitar e denunciar"]
  ])("resolves %s to its reviewed title", (slug, title) => {
    expect(resolveGuideSeoTitle(slug, "Título anterior", "Manchete")).toBe(title);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(title).not.toContain("Empregos São Luís");
  });
  it("preserves other SEO titles", () => {
    expect(resolveGuideSeoTitle("outro-guia", "Título SEO", "Manchete")).toBe("Título SEO");
  });
  it("preserves the existing fallback", () => {
    expect(resolveGuideSeoTitle("outro-guia", undefined, "Manchete")).toBe("Manchete");
    expect(resolveGuideSeoTitle("outro-guia", "", "Manchete")).toBe("Manchete");
  });
});
