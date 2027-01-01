import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { articles, authors, createDatabase } from "@es/db";
import { expect, test } from "@playwright/test";

// Database-backed public route. This fixture is restricted to the ephemeral CI
// postgres service; never creates or alters production or local user data.
test("guia local de golpe contém orientação oficial, título inteiro e mantém proteção do staging", async ({ page }) => {
  const dbUrl = process.env.DATABASE_URL;
  const parsed = dbUrl ? new URL(dbUrl) : null;
  test.skip(
    process.env.GITHUB_ACTIONS !== "true" ||
      process.env.APP_ENV !== "e2e" ||
      parsed?.hostname !== "127.0.0.1" ||
      parsed?.port !== "5432" ||
      parsed?.pathname !== "/empregos",
    "Fixture exclusiva do Postgres descartável do CI"
  );
  const connection = createDatabase(dbUrl!);
  const slug = "golpe-vaga-emprego-sao-luis";
  const authorId = randomUUID();
  let insertedArticleId: string | undefined;
  let insertedAuthor = false;
  try {
    const existing = await connection.db.select({ id: articles.id }).from(articles).where(eq(articles.slug, slug)).limit(1);
    if (!existing.length) {
      await connection.db.insert(authors).values({ id: authorId, name: "Redação Empregos São Luís", slug: "e2e-seguranca-" + authorId });
      insertedAuthor = true;
      const [created] = await connection.db.insert(articles).values({
        type: "GUIDE", authorId, title: "Golpe de vaga em São Luís: sinais de alerta antes do PIX",
        slug, excerpt: "Verifique uma oferta de emprego.", contentHtml: "<p>Fixture de texto anterior.</p>",
        seoTitle: "Golpe de vaga em São Luís: sinais de alerta antes | Empregos São Luís",
        status: "PUBLISHED", publishedAt: new Date("2020-01-01T12:00:00Z")
      }).returning({ id: articles.id });
      insertedArticleId = created?.id;
    }
    const response = await page.goto("/blog/" + slug);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("Golpe de vaga em São Luís: como evitar e denunciar — Empregos São Luís");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Golpe de vaga em São Luís: sinais de alerta antes do PIX");
    await expect(page.getByRole("heading", { name: "Onde registrar ocorrência em São Luís e no Maranhão" })).toBeVisible();
    await expect(page.getByText("Não existe garantia de estorno", { exact: false }).first()).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const body = page.locator("article");
    await expect(body.locator('a[href="https://www.gov.br/pt-br/servicos/registrar-ocorrencia-policial-online"]').first()).toBeVisible();
    await expect(body.locator('a[href="https://www.bcb.gov.br/meubc/faqs/p/o-que-e-e-como-funciona-o-mecanismo-especial-de-devolucao-med"]').first()).toBeVisible();
  } finally {
    if (insertedArticleId) await connection.db.delete(articles).where(eq(articles.id, insertedArticleId));
    if (insertedAuthor) await connection.db.delete(authors).where(eq(authors.id, authorId));
    await connection.close();
  }
});
