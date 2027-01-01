import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

describe("proteção dos anúncios em telas institucionais e de erro", () => {
  it("bloqueia os scripts AdSense sem mudar a configuração de conta ou os guias", () => {
    const page = readFileSync("apps/web/src/components/InstitutionalPage.astro", "utf8");
    const missing = readFileSync("apps/web/src/pages/404.astro", "utf8");
    const layout = readFileSync("apps/web/src/layouts/BaseLayout.astro", "utf8");
    expect(page).toContain("<BaseLayout disableAds");
    expect(page).not.toContain("<AdSlot");
    expect(missing).toContain("noindex disableSeoGraph disableAds");
    expect(layout).toContain("const adsEnabled = !disableAds");
    expect(layout).toContain("{adsEnabled && <script");
    expect(layout).toContain("pagead2.googlesyndication.com/pagead/js/adsbygoogle.js");
  });
});
