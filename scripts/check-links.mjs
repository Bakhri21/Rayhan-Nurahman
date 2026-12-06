import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve("dist");
const files = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else if (name.endsWith(".html")) files.push(full);
  }
}

walk(root);

const broken = new Map();
const externalWithoutRel = new Map();

for (const file of files) {
  const html = readFileSync(file, "utf8");
  const page = "/" + file.slice(root.length + 1).replace(/\\/g, "/");

  for (const match of html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)) {
    const tag = match[0];
    const href = match[1];

    if (href.startsWith("http")) {
      if (!/rel="[^"]*noopener/.test(tag)) {
        const list = externalWithoutRel.get(href) ?? [];
        list.push(page);
        externalWithoutRel.set(href, list);
      }
      continue;
    }

    if (!href.startsWith("/") || href.startsWith("/_astro/")) continue;
    if (href.includes("#") && !href.startsWith("/#")) continue;

    const clean = href.split("#")[0].split("?")[0];
    const candidates = clean.endsWith("/")
      ? [join(root, clean, "index.html")]
      : [join(root, clean), join(root, clean + ".html"), join(root, clean, "index.html")];

    if (!candidates.some((candidate) => existsSync(candidate))) {
      const list = broken.get(href) ?? [];
      list.push(page);
      broken.set(href, list);
    }
  }
}

console.log("HTML files:", files.length);
console.log("Broken internal links:", broken.size);
for (const [href, pages] of broken) console.log(" ", href, "->", pages.join(", "));
console.log("External links without noopener:", externalWithoutRel.size);
for (const [href, pages] of externalWithoutRel) console.log(" ", href, "->", pages.join(", "));
