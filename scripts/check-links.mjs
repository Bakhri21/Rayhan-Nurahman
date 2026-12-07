import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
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
const ogMissing = new Map();
const ogOffsite = new Map();
const deadDomain = [];

const DEAD_DOMAINS = [
  "https://rayhannurahman.dev",
  "https://portfolio.rayhannurahman.workers.dev",
];

for (const file of files) {
  const html = readFileSync(file, "utf8");
  const page = "/" + file.slice(root.length + 1).replace(/\\/g, "/");

  if (DEAD_DOMAINS.some((domain) => html.includes(domain))) deadDomain.push(page);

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

  const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  const canonicalOrigin = canonical ? new URL(canonical).origin : null;

  for (const match of html.matchAll(/<meta property="og:image" content="([^"]+)"/g)) {
    const imageUrl = new URL(match[1], canonical ?? "http://local.test");

    if (canonicalOrigin && imageUrl.origin !== canonicalOrigin) {
      const list = ogOffsite.get(match[1]) ?? [];
      list.push(page);
      ogOffsite.set(match[1], list);
      continue;
    }

    const candidate = join(root, decodeURIComponent(imageUrl.pathname));
    if (!existsSync(candidate)) {
      const list = ogMissing.get(match[1]) ?? [];
      list.push(page);
      ogMissing.set(match[1], list);
    }
  }
}

const missingFiles = ["404.html", "en/404.html", "_headers"].filter(
  (name) => !existsSync(join(root, name)),
);

const problems =
  broken.size +
  externalWithoutRel.size +
  ogMissing.size +
  ogOffsite.size +
  deadDomain.length +
  missingFiles.length;

console.log("HTML files:", files.length);
console.log("Broken internal links:", broken.size);
for (const [href, pages] of broken) console.log(" ", href, "->", pages.join(", "));
console.log("External links without noopener:", externalWithoutRel.size);
for (const [href, pages] of externalWithoutRel) console.log(" ", href, "->", pages.join(", "));
console.log("Missing OG images:", ogMissing.size);
for (const [src, pages] of ogMissing) console.log(" ", src, "->", pages.join(", "));
console.log("OG images on another origin:", ogOffsite.size);
for (const [src, pages] of ogOffsite) console.log(" ", src, "->", pages.join(", "));
console.log("References to the retired domain:", deadDomain.length);
for (const page of deadDomain) console.log(" ", page);
console.log("Missing required build files:", missingFiles.length);
for (const name of missingFiles) console.log(" ", name);

if (problems > 0) process.exitCode = 1;
