import { existsSync } from "node:fs";
import { copyFile } from "node:fs/promises";
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

const SITE_URL = process.env.PUBLIC_SITE_URL || "https://portfolio.rayhannurahman.workers.dev";

// Cloudflare Workers Static Assets serves the nearest 404.html for unmatched
// paths. Astro only emits en/404/index.html, so copy it to en/404.html to give
// /en/* routes a native English 404 without relying on client-side JavaScript.
function localized404() {
  return {
    name: "localized-404",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const source = new URL("en/404/index.html", dir);
        const target = new URL("en/404.html", dir);

        if (!existsSync(source)) {
          logger.warn("en/404/index.html not found, skipping en/404.html");
          return;
        }

        await copyFile(source, target);
        logger.info("created en/404.html");
      },
    },
  };
}

export default defineConfig({
  site: SITE_URL,
  compressHTML: true,
  i18n: {
    defaultLocale: "id",
    locales: ["id", "en"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  markdown: {
    shikiConfig: {
      theme: "github-dark-high-contrast",
    },
  },
  integrations: [
    mdx(),
    sitemap({
      i18n: {
        defaultLocale: "id",
        locales: {
          id: "id-ID",
          en: "en-US",
        },
      },
    }),
    localized404(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
