import { expect, test } from "@playwright/test";

test("políticas explicam coleta e compartilhamento publicitário Google e escolhas reais", async ({ page }) => {
  const privacy = await page.goto("/privacidade");
  expect(privacy?.status()).toBe(200);
  const disclosure = page.getByRole("region", { name: "Publicidade e serviços do Google" });
  await expect(disclosure).toContainText(/endereço IP/);
  await expect(disclosure).toContainText(/identificadores/);
  await expect(disclosure).toContainText(/ler cookies de terceiros/);
  await expect(disclosure).toContainText(/web beacons/);
  await expect(disclosure.locator('a[href="https://policies.google.com/technologies/partner-sites?hl=pt-BR"]')).toBeVisible();
  const cookies = await page.goto("/cookies");
  expect(cookies?.status()).toBe(200);
  await expect(page.getByRole("main")).not.toContainText("personalizar categorias");
  await expect(page.getByRole("main")).toContainText(/sem controles individuais/);
  await expect(page.getByRole("region", { name: "Cookies de publicidade de terceiros" })).toContainText(/não remove automaticamente/);
  const banner = page.getByRole("dialog", { name: "Consentimento de cookies" });
  await banner.getByRole("button", { name: "Preferências" }).click();
  await expect(banner).toContainText(/em conjunto/);
  await expect(banner.getByRole("link", {name: "Política de cookies"})).toBeVisible();
  await expect(banner.getByRole("link", {name: "privacidade"})).toBeVisible();
});


test("institucional e erro 404 não têm anúncios, mesmo após consentimento", async ({ page, context }) => {
  await page.goto("/");
  await context.addCookies([{ name: "es_consent_ads", value: "yes", url: page.url() }]);
  for (const path of ["/sobre", "/redacao", "/contato", "/privacidade", "/cookies", "/termos", "/lgpd", "/politica-editorial", "/404-teste-nao-existe"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(path.endsWith("nao-existe") ? 404 : 200);
    await expect(page.locator('script[src*="pagead2.googlesyndication.com"]'), path).toHaveCount(0);
    await expect(page.locator("ins.adsbygoogle"), path).toHaveCount(0);
  }
});
