import { describe, expect, it } from "vitest";
import { resolveNewsSeoTitle } from "./news-editorial-content-overrides";

describe("news page metadata", () => {
  it.each([
  [
    "vagas-hotelaria-temporada-sao-luis",
    "Seleção em hotelaria em São Luís: o que conferir"
  ],
  [
    "contrato-temporario-temporada-direitos",
    "Contrato temporário: o que conferir antes de assinar"
  ],
  [
    "feriado-ponto-facultativo-sao-luis",
    "Feriado ou ponto facultativo em São Luís: o que muda"
  ],
  [
    "decimo-terceiro-salario-pagamento-clt",
    "13º salário: o que conferir no holerite"
  ],
  [
    "imposto-de-renda-2026-trabalhador-clt",
    "IR 2026 para trabalhador CLT: como evitar golpes"
  ]
])("uses the complete reviewed title for %s", (slug, expected) => {
    const title = resolveNewsSeoTitle(slug, "Título truncado e | Empregos São Luís", "Manchete editorial");
    expect(title).toBe(expected);
    expect(title).not.toContain("Empregos São Luís");
  });

  it("preserves an intentional branded title without adding a second suffix", () => {
    expect(resolveNewsSeoTitle("outra-noticia", "Tema | Empregos São Luís", "Manchete")).toBe("Tema | Empregos São Luís");
  });

  it.each([null, undefined, "", "  "])("falls back to the headline for empty metadata: %s", (storedTitle) => {
    expect(resolveNewsSeoTitle("outra-noticia", storedTitle, "Manchete")).toBe("Manchete");
  });
});
