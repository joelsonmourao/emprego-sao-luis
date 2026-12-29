import { createDatabase, settings } from "@es/db";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { INSTITUTIONAL_DEFAULTS_HTML } from "./institutional-defaults";
import { jobBoardPublicGate } from "./job-board-gate";

export const INSTITUTIONAL_SLUGS = [
  "quem-somos",
  "sobre",
  "redacao",
  "contato",
  "privacidade",
  "cookies",
  "termos",
  "lgpd",
  "politica-editorial",
  "politica-correcoes",
  "politica-fontes",
  "politica-imagens",
  "seguranca-candidatos",
  "anunciar-vaga",
  "area-empresas",
  "trabalhe-conosco"
] as const;

export type InstitutionalSlug = (typeof INSTITUTIONAL_SLUGS)[number];

export interface InstitutionalPage {
  slug: InstitutionalSlug;
  title: string;
  contentHtml: string;
  seoTitle: string;
  metaDescription: string;
  canonicalPath: string;
  published: boolean;
}

const pageSchema = z.object({
  slug: z.enum(INSTITUTIONAL_SLUGS),
  title: z.string().min(2),
  contentHtml: z.string().min(1),
  seoTitle: z.string().min(2),
  metaDescription: z.string().min(10),
  canonicalPath: z.string().startsWith("/"),
  published: z.boolean().default(true)
});

const defaults: Record<InstitutionalSlug, InstitutionalPage> = {
  "quem-somos": {
    slug: "quem-somos",
    title: "Quem somos",
    seoTitle: "Quem somos — Empregos São Luís",
    metaDescription: "Conheça o Empregos São Luís, portal de vagas verificadas em São Luís e no Maranhão.",
    canonicalPath: "/quem-somos",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML["quem-somos"]
  },
  sobre: {
    slug: "sobre",
    title: "Sobre",
    seoTitle: "Sobre — Empregos São Luís",
    metaDescription: "Missão e propósito do Empregos São Luís.",
    canonicalPath: "/sobre",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML.sobre
  },
  redacao: {
    slug: "redacao",
    title: "Redação",
    seoTitle: "Redação — Empregos São Luís",
    metaDescription: "Como a redação do Empregos São Luís organiza notícias, guias e conteúdos institucionais.",
    canonicalPath: "/redacao",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML.redacao
  },
  contato: {
    slug: "contato",
    title: "Contato",
    seoTitle: "Contato — Empregos São Luís",
    metaDescription: "Fale com a equipe do Empregos São Luís.",
    canonicalPath: "/contato",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML.contato
  },
  privacidade: {
    slug: "privacidade",
    title: "Política de privacidade",
    seoTitle: "Privacidade — Empregos São Luís",
    metaDescription: "Como tratamos dados pessoais no Empregos São Luís.",
    canonicalPath: "/privacidade",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML.privacidade
  },
  cookies: {
    slug: "cookies",
    title: "Política de cookies",
    seoTitle: "Cookies — Empregos São Luís",
    metaDescription: "Uso de cookies e tecnologias semelhantes.",
    canonicalPath: "/cookies",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML.cookies
  },
  termos: {
    slug: "termos",
    title: "Termos de uso",
    seoTitle: "Termos — Empregos São Luís",
    metaDescription: "Condições de uso do portal Empregos São Luís.",
    canonicalPath: "/termos",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML.termos
  },
  lgpd: {
    slug: "lgpd",
    title: "LGPD",
    seoTitle: "LGPD — Empregos São Luís",
    metaDescription: "Direitos do titular e canal de atendimento LGPD.",
    canonicalPath: "/lgpd",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML.lgpd
  },
  "politica-editorial": {
    slug: "politica-editorial",
    title: "Política editorial",
    seoTitle: "Política editorial — Empregos São Luís",
    metaDescription: "Critérios editoriais para notícias e conteúdos.",
    canonicalPath: "/politica-editorial",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML["politica-editorial"]
  },
  "politica-correcoes": {
    slug: "politica-correcoes",
    title: "Política de correções",
    seoTitle: "Correções — Empregos São Luís",
    metaDescription: "Como reportar e corrigir informações no portal.",
    canonicalPath: "/politica-correcoes",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML["politica-correcoes"]
  },
  "politica-fontes": {
    slug: "politica-fontes",
    title: "Política de fontes",
    seoTitle: "Fontes — Empregos São Luís",
    metaDescription: "Critérios de verificação de fontes de vagas.",
    canonicalPath: "/politica-fontes",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML["politica-fontes"]
  },
  "politica-imagens": {
    slug: "politica-imagens",
    title: "Política de imagens",
    seoTitle: "Política de imagens — Empregos São Luís",
    metaDescription: "Como o Empregos São Luís produz, identifica, credita e corrige imagens editoriais.",
    canonicalPath: "/politica-imagens",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML["politica-imagens"]
  },
  "seguranca-candidatos": {
    slug: "seguranca-candidatos",
    title: "Segurança para candidatos",
    seoTitle: "Segurança — Empregos São Luís",
    metaDescription: "Orientações para candidatura segura.",
    canonicalPath: "/seguranca-candidatos",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML["seguranca-candidatos"]
  },
  "anunciar-vaga": {
    slug: "anunciar-vaga",
    title: "Anunciar vaga",
    seoTitle: "Anunciar vaga — Empregos São Luís",
    metaDescription: "Como empresas podem divulgar vagas.",
    canonicalPath: "/anunciar-vaga",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML["anunciar-vaga"]
  },
  "area-empresas": {
    slug: "area-empresas",
    title: "Área para empresas",
    seoTitle: "Empresas — Empregos São Luís",
    metaDescription: "Soluções para empregadores no Empregos São Luís.",
    canonicalPath: "/area-empresas",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML["area-empresas"]
  },
  "trabalhe-conosco": {
    slug: "trabalhe-conosco",
    title: "Trabalhe conosco",
    seoTitle: "Trabalhe conosco — Empregos São Luís",
    metaDescription: "Oportunidades na equipe do portal.",
    canonicalPath: "/trabalhe-conosco",
    published: true,
    contentHtml: INSTITUTIONAL_DEFAULTS_HTML["trabalhe-conosco"]
  }
};

const editorialInstitutionalCopy = {
  "quem-somos": {
    contentHtml: `
<p>O <strong>Empregos São Luís</strong> é um portal editorial independente de notícias, carreira e orientação profissional para São Luís, a Região Metropolitana e o Maranhão. A leitura dos guias é gratuita.</p>
<h2>O que está disponível hoje?</h2>
<p>O quadro público de vagas, os filtros de cidades e empresas e os alertas de candidatura estão temporariamente pausados. Continuam disponíveis as <a href="/noticias">notícias</a>, os <a href="/blog">guias de carreira</a> e as orientações de <a href="/seguranca-candidatos">segurança para candidatos</a>. Não apresentamos artigos informativos como ofertas de emprego abertas.</p>
<h2>Onde procurar oportunidades de trabalho?</h2>
<p>Para pesquisar vagas compatíveis com seu perfil, consulte o <a href="https://www.gov.br/pt-br/servicos/buscar-emprego-no-sistema-nacional-de-emprego-sine">serviço oficial do Sine</a> e o <a href="https://www.trabalho.ma.gov.br/programas-ou-campanhas/sistema-nacional-de-emprego-sine">Sine do Maranhão</a>. Atualize seus dados profissionais e a região em que pode trabalhar. Antes de enviar o currículo, confira o anúncio original, o local de trabalho, os requisitos e o prazo da inscrição.</p>
<h2>Como produzimos as informações</h2>
<p>Organizamos guias com orientações práticas e notícias com fontes identificadas. Saiba como avaliamos as informações na <a href="/politica-fontes">política de fontes</a> e os critérios de publicação na <a href="/politica-editorial">política editorial</a>. O portal não é agência de recrutamento, não realiza seleção e não garante emprego.</p>
<h2>Contato e correções</h2>
<p>Se encontrar informação incorreta ou desatualizada, informe a URL e a fonte que permite corrigir o erro pelo <a href="/contato">formulário oficial</a>. Consulte também a <a href="/politica-correcoes">política de correções</a> e a página da <a href="/redacao">redação</a>. Não envie senhas nem documentos pessoais para pedir uma correção.</p>
<p>Nosso canal no Instagram é <a href="https://www.instagram.com/empregosaoluis/" target="_blank" rel="noopener">@empregosaoluis</a>.</p>
`,
    metaDescription: "Conheça o portal editorial Empregos São Luís: notícias, carreira, fontes e guias gratuitos para candidatos no Maranhão."
  },
  sobre: {
    contentHtml: `
<p>O Empregos São Luís é dedicado à informação sobre carreira e mercado de trabalho na região de São Luís e no Maranhão. O quadro de vagas está temporariamente pausado; os conteúdos editoriais continuam disponíveis.</p>
<h2>Como usar o portal</h2>
<ul>
<li>Para se preparar para seleção, consulte os <a href="/blog">guias de currículo e entrevista</a>.</li>
<li>Para entender movimentações do mercado local, acompanhe as <a href="/noticias">notícias</a> e confira as datas e fontes de cada texto.</li>
<li>Antes de encaminhar dados a um recrutador, consulte as orientações de <a href="/seguranca-candidatos">segurança</a>.</li>
</ul>
<p>Conheça nossa <a href="/quem-somos">identidade, finalidade e canais oficiais</a> ou envie sugestões à <a href="/redacao">redação</a>.</p>
`,
    metaDescription: "Saiba como usar os guias gratuitos, notícias e orientações de carreira do Empregos São Luís."
  }
} as const;

/** Display accurate legacy institutional copy while the public job board is paused.
 * Preserve explicitly edited pages, metadata and all URLs; do not persist changes.
 */
export function adaptInstitutionalPageForEditorialMode(page: InstitutionalPage, paused: boolean): InstitutionalPage {
  if (!paused || (page.slug !== "quem-somos" && page.slug !== "sobre")) return page;
  const copy = editorialInstitutionalCopy[page.slug];
  return {
    ...page,
    contentHtml: page.contentHtml.trim() === defaults[page.slug].contentHtml.trim() ? copy.contentHtml : page.contentHtml,
    metaDescription: page.metaDescription === defaults[page.slug].metaDescription ? copy.metaDescription : page.metaDescription
  };
}

export async function getInstitutionalPages(): Promise<Record<InstitutionalSlug, InstitutionalPage>> {
  if (!process.env.DATABASE_URL) return defaults;
  const connection = createDatabase(process.env.DATABASE_URL);
  try {
    const [row] = await connection.db.select().from(settings).where(eq(settings.key, "institutional_pages")).limit(1);
    if (!row?.value || typeof row.value !== "object") return defaults;
    const stored = row.value as Record<string, Partial<InstitutionalPage>>;
    const merged = { ...defaults };
    for (const slug of INSTITUTIONAL_SLUGS) {
      const parsed = pageSchema.safeParse({ ...defaults[slug], ...stored[slug] });
      if (parsed.success) merged[slug] = parsed.data;
    }
    return merged;
  } catch {
    return defaults;
  } finally {
    await connection.close();
  }
}

export async function getInstitutionalPage(slug: InstitutionalSlug): Promise<InstitutionalPage> {
  const pages = await getInstitutionalPages();
  const page = pages[slug];
  if (slug !== "quem-somos" && slug !== "sobre") return page;
  const gate = await jobBoardPublicGate();
  return adaptInstitutionalPageForEditorialMode(page, gate.paused);
}

export async function saveInstitutionalPages(pages: Partial<Record<InstitutionalSlug, InstitutionalPage>>) {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");
  const current = await getInstitutionalPages();
  const next = { ...current };
  for (const [slug, value] of Object.entries(pages)) {
    const parsed = pageSchema.safeParse({ ...current[slug as InstitutionalSlug], ...value });
    if (parsed.success) next[parsed.data.slug] = parsed.data;
  }
  const connection = createDatabase(process.env.DATABASE_URL);
  try {
    await connection.db.insert(settings).values({ key: "institutional_pages", value: next, public: true }).onConflictDoUpdate({ target: settings.key, set: { value: next, public: true, updatedAt: new Date() } });
    return next;
  } finally {
    await connection.close();
  }
}
