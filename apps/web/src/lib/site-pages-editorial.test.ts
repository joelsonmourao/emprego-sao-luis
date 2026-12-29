import { afterEach, describe, expect, it, vi } from "vitest";
import { adaptInstitutionalPageForEditorialMode, getInstitutionalPages } from "./site-pages";

afterEach(() => vi.unstubAllEnvs());

describe("institutional pages in editorial mode", () => {
  async function defaults() {
    vi.stubEnv("DATABASE_URL", "");
    return getInstitutionalPages();
  }

  it("uses transparent editorial copy for both affected default pages without changing canonical paths", async () => {
    const pages = await defaults();
    for (const slug of ["quem-somos", "sobre"] as const) {
      const original = pages[slug];
      const revised = adaptInstitutionalPageForEditorialMode(original, true);
      expect(revised.contentHtml).not.toEqual(original.contentHtml);
      expect(revised.contentHtml).toContain("temporariamente pausado");
      expect(revised.canonicalPath).toBe(original.canonicalPath);
      expect(revised.seoTitle).toBe(original.seoTitle);
      expect(revised.published).toBe(original.published);
    }
  });

  it("leaves active mode and unrelated institutional pages intact", async () => {
    const pages = await defaults();
    expect(adaptInstitutionalPageForEditorialMode(pages["quem-somos"], false)).toBe(pages["quem-somos"]);
    expect(adaptInstitutionalPageForEditorialMode(pages.contato, true)).toBe(pages.contato);
  });

  it("preserves customized copy and metadata independently", async () => {
    const original = (await defaults()).sobre;
    const customBody = { ...original, contentHtml: "<p>Texto editorial personalizado.</p>" };
    const customMeta = { ...original, metaDescription: "Descrição editorial personalizada." };
    const customBoth = { ...customBody, metaDescription: customMeta.metaDescription };
    expect(adaptInstitutionalPageForEditorialMode(customBody, true).contentHtml).toBe(customBody.contentHtml);
    expect(adaptInstitutionalPageForEditorialMode(customMeta, true).metaDescription).toBe(customMeta.metaDescription);
    expect(adaptInstitutionalPageForEditorialMode(customBoth, true)).toEqual(customBoth);
  });
});
