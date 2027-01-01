import { expect, test } from "@playwright/test";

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
