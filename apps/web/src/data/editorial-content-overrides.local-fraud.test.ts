import { describe, expect, it } from "vitest";
import { getEditorialContentOverride } from "./editorial-content-overrides";

describe("guia local de segurança na busca por emprego", () => {
  it("preserva a revisão factual e indica os canais oficiais sem garantir estorno", () => {
    const guide = getEditorialContentOverride("golpe-vaga-emprego-sao-luis");
    expect(guide?.reviewedAt).toBe("2026-12-31");
    const html = guide?.contentHtml ?? "";
    expect(html).toContain('https://www.policiacivil.ma.gov.br/');
    expect(html).toContain('https://www.gov.br/pt-br/servicos/registrar-ocorrencia-policial-online');
    expect(html).toContain('https://www.bcb.gov.br/meubc/faqs/p/o-que-e-e-como-funciona-o-mecanismo-especial-de-devolucao-med');
    expect(html).toContain('https://www.gov.br/pt-br/servicos/consultar-cadastro-nacional-de-pessoas-juridicas');
    expect(html).toContain("Não existe garantia de estorno");
    expect(html).toContain("Exemplo fictício");
    expect(html).not.toContain('href="/vagas');
    expect(html).not.toContain("<h1");
  });
});
