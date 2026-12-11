import { describe, expect, it } from "vitest";
import { presentEditorialImages, shouldHideEditorialImage } from "./public-editorial-images";

describe("capas editoriais públicas", () => {
  it.each([
    ["/covers/auto-editorial/guia.webp", true],
    ["https://www.empregossaoluis.com.br/covers/auto-editorial/guia.webp", true],
    ["/covers/sl-local/outro-guia.webp", true],
    ["/covers/sl-local/guia.webp", false],
    ["/covers/adsense-quality/guia.webp", false],
    ["https://images.example/covers/sl-local/outro-guia.webp", false],
    ["javascript:alert(1)", true]
  ])("aplica a decisão correta a %s", (url, hide) => {
    expect(shouldHideEditorialImage("guia", url)).toBe(hide);
  });

  it.each([
    "vagas-estoque-logistica-sao-luis",
    "vagas-hotelaria-temporada-sao-luis",
    "vagas-call-center-sao-luis",
    "vaga-recepcionista-clinica-sao-luis",
    "vaga-sazonal-comercio-sao-luis"
  ])("não trata o guia %s como uma vaga aberta", (slug) => {
    expect(shouldHideEditorialImage(slug, "/covers/sl-local/" + slug + ".webp")).toBe(true);
  });

  it("retira a mídia antiga de todos os campos sem alterar a origem", () => {
    const article = {
      slug: "guia",
      title: "Guia de exemplo",
      coverImageUrl: "/covers/auto-editorial/guia.webp",
      coverImageAlt: "Capa",
      coverImageCaption: "Legenda",
      coverImageCredit: "Crédito",
      coverImageWidth: 1200,
      coverImageHeight: 675,
      coverImageVariants: { hero: { url: "/cover.webp" } },
      ogImageUrl: "/cover.webp",
    };
    expect(presentEditorialImages(article)).toMatchObject({
      slug: "guia",
      title: "Guia de exemplo",
      coverImageUrl: null,
      coverImageAlt: null,
      coverImageCaption: null,
      coverImageCredit: null,
      coverImageWidth: null,
      coverImageHeight: null,
      coverImageVariants: null,
      ogImageUrl: null
    });
    expect(article.coverImageUrl).toBe("/covers/auto-editorial/guia.webp");
    const approved = { ...article, coverImageUrl: "/covers/sl-local/guia.webp", ogImageUrl: "/covers/auto-editorial/guia.webp" };
    expect(presentEditorialImages(approved)).toMatchObject({ coverImageUrl: approved.coverImageUrl, ogImageUrl: null });
  });
});
