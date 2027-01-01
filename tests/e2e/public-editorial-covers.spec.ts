import { expect, test } from "@playwright/test";

test("guia editorial sem imagem genérica mantém leitura e navegação no celular", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/blog");
  const guides = page.getByRole("region", { name: "Guias da redação com revisão automatizada" });
  await expect(guides).toBeVisible();
  await expect(guides.locator("img")).toHaveCount(0);
  const firstGuide = guides.getByRole("listitem").first();
  await expect(firstGuide.locator("time[datetime]")).toBeVisible();
  const link = firstGuide.getByRole("link");
  const href = await link.getAttribute("href");
  expect(href).toMatch(/^\/blog\/[a-z0-9-]+$/);
  const viewport = page.viewportSize()!;
  const box = await firstGuide.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
  await link.click();
  await expect(page).toHaveURL(new RegExp(href + "$"));
  const article = page.locator("article").first();
  await expect(article.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(article.locator('img[src*="/covers/auto-editorial/"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:image"][content*="/covers/auto-editorial/"]')).toHaveCount(0);
});
