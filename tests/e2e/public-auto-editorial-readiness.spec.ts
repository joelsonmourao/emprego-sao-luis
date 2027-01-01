import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
const manifest = JSON.parse(readFileSync(new URL("../../apps/web/src/data/auto-editorial-manifest.json", import.meta.url), "utf8")) as Array<{ slug: string }>;
import { getEditorialContentOverride } from "../../apps/web/src/data/editorial-content-overrides";

test("guia automático mantém URL pública e fontes legíveis, com exercício local", async ({ page }) => {
  const response = await page.goto("/blog/auxiliar-para-conferencia-evidencias-entrevista");
  expect(response?.status()).toBe(200);
  const body = page.locator("article");
  await expect(body.getByRole("heading", { name: "Pratique a diferença entre contagem e conferência" })).toBeVisible();
  await expect(body.locator('a[href="https://www.trabalho.ma.gov.br/programas-ou-campanhas/sistema-nacional-de-emprego-sine"]').first()).toBeVisible();
  await expect(body.locator('a[href="https://www.gov.br/pt-br/servicos/buscar-emprego-no-sistema-nacional-de-emprego-sine"]').first()).toBeVisible();
  await expect(body).not.toContainText('<a href="https://www.gov.br/pt-br/servicos/');
  await expect(body).toContainText("sem revisão factual humana individual");
  await expect(page.locator('script[src*="pagead2.googlesyndication.com"]')).toHaveCount(0);
});


test("revista não apresenta guias automáticos como destaques editoriais", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  const editorialHome = await page.locator(".es-magazine-cover").count();
  test.skip(!editorialHome, "Portal em modo de vagas neste ambiente");
  const highlighted = await page.locator(".es-magazine-cover a[href^='/blog/'], .es-magazine-guides-grid a[href^='/blog/']").evaluateAll(links => links.map(link => link.getAttribute("href")));
  for (const item of manifest.filter(item => !getEditorialContentOverride(item.slug))) {
    expect(highlighted).not.toContain("/blog/" + item.slug);
  }
  const archive = await page.goto("/blog/auxiliar-para-conferencia-evidencias-entrevista");
  expect(archive?.status()).toBe(200);
  await expect(page.locator("article")).toContainText("sem revisão factual humana individual");
});

test("redação distingue revisão factual humana de verificação automática", async ({ page }) => {
  const response = await page.goto("/redacao");
  expect(response?.status()).toBe(200);
  await expect(page.locator("main")).not.toContainText("Textos passam por revisão interna antes da publicação.");
});
