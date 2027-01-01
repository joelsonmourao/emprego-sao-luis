import { describe, it, expect } from "vitest";
import { listAutoEditorialArticles } from "./auto-editorial";
import { getEditorialContentOverride } from "../data/editorial-content-overrides";

const cases = [
  [
    "entrevista-recepcao-clinica-organizacao-atendimento",
    "Uma agenda que protege os pacientes",
    "https://www.gov.br/anpd/pt-br/acesso-a-informacao/perguntas-frequentes"
  ],
  [
    "vaga-emprego-horario-transporte-deslocamento",
    "Compare o trajeto em São Luís com números seus",
    "https://www.saoluis.ma.gov.br/bilhete-unico"
  ],
  [
    "migrar-comercio-para-escritorio-evidencias-entrevista",
    "Monte uma evidência administrativa em 20 minutos",
    "https://www.gov.br/trabalho-e-emprego/pt-br/servicos/trabalhador/mais-acoes/classificacao-brasileira-de-ocupacoes"
  ],
  [
    "atendimento-farmacia-perguntas-rotina-antes-aceitar",
    "Separe uma pergunta comercial de uma decisão sobre medicamento",
    "https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/genericos"
  ],
  [
    "apoio-laboratorio-perguntas-rotina-seguranca-entrevista",
    "Atualização da referência sanitária e exercício de rastreabilidade",
    "https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2025/anvisa-esclarece-duvidas-sobre-servicos-que-realizam-exames-de-analises-clinicas-eac/"
  ],
  [
    "vaga-sem-nome-empresa-como-verificar",
    "Verifique uma empresa sem confiar apenas no logotipo",
    "https://www.gov.br/pt-br/servicos/consultar-cadastro-nacional-de-pessoas-juridicas"
  ],
  [
    "entrevista-endereco-diferente-do-anuncio-como-verificar",
    "Quando a matriz e o local da entrevista são diferentes",
    "https://www.gov.br/pt-br/servicos/consultar-cadastro-nacional-de-pessoas-juridicas"
  ],
  [
    "salario-variavel-em-vaga-como-esclarecer",
    "Simule o que muda quando o variável não é garantido",
    "https://www.treslagoas.ms.gov.br/funtrab-alerta-sobre-tentativas-de-golpe-envolvendo-falsas-ofertas-de-emprego/"
  ],
  [
    "apoio-em-hotelaria-rotinas-e-entrevista",
    "Exercício de passagem de turno sem expor hóspedes",
    "https://www.gov.br/trabalho-e-emprego/pt-br/servicos/trabalhador/mais-acoes/classificacao-brasileira-de-ocupacoes"
  ],
  [
    "assistente-faturamento-conferencia-documentos-rotina",
    "Treino de conferência de faturamento com três pedidos fictícios",
    "https://www.gov.br/trabalho-e-emprego/pt-br/servicos/trabalhador/mais-acoes/classificacao-brasileira-de-ocupacoes"
  ],
  [
    "auxiliar-inventario-contagem-conferencia-experiencia",
    "Uma contagem cega fictícia e a segunda conferência",
    "https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/seguranca-e-saude-no-trabalho/ctpp-nrs/normas-regulamentadoras-nrs"
  ],
  [
    "boleto-treinamento-obrigatorio-recrutamento-verificar",
    "Guarde o boleto sem fazer o pagamento como teste",
    "https://www.treslagoas.ms.gov.br/funtrab-alerta-sobre-tentativas-de-golpe-envolvendo-falsas-ofertas-de-emprego/"
  ]
] as const;

describe("Auditoria editorial individual de janeiro de 2027", () => {
  const items = listAutoEditorialArticles(undefined, new Date("2027-01-01T12:00:00Z"));
  it("preserva os 49 itens e os avisos de automação", () => {
    expect(items).toHaveLength(49);
    expect(new Set(items.map(item => item.slug)).size).toBe(49);
    for (const item of items) {
      expect(item.contentHtml).toMatch(/<a[^>]+href="https?:\/\//);
      expect(item.editorialCheck).toBe("QA_AUTOMATIZADO_SEM_VERIFICACAO_HUMANA");
    }
  });
  for (const [slug, heading, source] of cases) {
    it("revisão própria e fonte oficial: " + slug, () => {
      const item = items.find(article => article.slug === slug)!;
      expect(item.contentHtml).toContain(heading);
      expect(item.contentHtml).toContain(source);
      expect(item.sources).toContain(source);
    });
  }
  it("atualiza a referência de laboratório e boleto sem reintroduzir endereços anteriores", () => {
    const lab = items.find(article => article.slug === "apoio-laboratorio-perguntas-rotina-seguranca-entrevista")!;
    expect(lab.contentHtml).toContain("RDC 1.043/2026");
    expect(lab.contentHtml).not.toContain("/2023/norma-da-anvisa-pode-ampliar");
    const boleto = items.find(article => article.slug === "boleto-treinamento-obrigatorio-recrutamento-verificar")!;
    expect(boleto.contentHtml).not.toContain("agenciadenoticias.ms.gov.br/funtrab-alerta");
  });
  it("registra salário mínimo e atualização trabalhista sem apagar guias", () => {
    const salary = items.find(article => article.slug === "salario-variavel-em-vaga-como-esclarecer")!;
    expect(salary.contentHtml).toContain("R$ 1.743");
    expect(salary.sources.some(source => source.includes("decreto-n-13.219"))).toBe(true);
    for (const slug of ["escala-6x1-o-que-perguntar", "trabalhar-fim-de-semana-folga-adicional"]) {
      const guide = getEditorialContentOverride(slug)!;
      expect(guide.reviewedAt).toBe("2027-01-01");
      expect(guide.contentHtml).toContain("42 horas");
      expect(guide.contentHtml).toContain("40 horas");
      expect(guide.contentHtml).toContain("fim-da-escala-6-x-1/escala-5x2");
      expect(guide.contentHtml).toMatch(/dois repousos|duas folgas/);
    }
  });
});
