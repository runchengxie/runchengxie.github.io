import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { applyPatch } from "diff";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://runchengxie.com",
  trailingSlash: "always",
  // Apply the publication's A5 effects in memory. The vendor snapshot stays intact.
  vite: {
    plugins: [{
      name: "home-wave",
      enforce: "pre",
      load(id) {
        if (!id.endsWith("/src/vendor/enrichr/particle-wave.js")) return;
        const patch = fileURLToPath(new URL("./home-wave.patch", import.meta.url));
        this.addWatchFile(patch);
        const source = readFileSync(id, "utf8").replaceAll("\r\n", "\n");
        const digest = createHash("sha256").update(source).digest("hex");
        if (digest !== "ce368cbc825c6f94ec9f2d51b50e4a75bc5e545274e5eeda4020fbc814d8aa13")
          throw new Error("Review the home wave adapter against the new renderer");
        const code = applyPatch(source, readFileSync(patch, "utf8").replaceAll("\r\n", "\n"));
        if (code === false) throw new Error("Failed to apply the home wave adapter");
        return code;
      },
    }],
  },
  integrations: [sitemap({
    filter: (url) => /^\/(en|zh)\//.test(new URL(url).pathname) && !url.includes("/404/"),
  })],
});
