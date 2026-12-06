import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";

const paper = "#f7f6f2";
const ink = "#111827";
const muted = "#5f6672";
const accent = "#1e3a8a";
const line = "#9ca3af";

const esc = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const projects = [
  {
    n: "01",
    slug: "berlian-teknik-nusantara",
    title: "Berlian Teknik",
    subtitle: "Company profile & cable catalogue",
    stack: "LARAVEL · MYSQL · 2026",
    year: "2026",
  },
  {
    n: "02",
    slug: "abu-berkah-teknik",
    title: "Abu Berkah Teknik",
    subtitle: "HVAC & MEP contractor profile",
    stack: "HTML · CSS · JAVASCRIPT · 2026",
    year: "2026",
  },
  {
    n: "03",
    slug: "web-inovasion",
    title: "Web Inovasion",
    subtitle: "Freelance web service site",
    stack: "ASTRO · TAILWIND CSS · 2026",
    year: "2026",
  },
];

const cover = ({ n, title, subtitle, stack, year }) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1200 750">
  <rect width="1200" height="750" fill="${paper}"/>
  <rect x="24" y="24" width="1152" height="702" fill="none" stroke="${ink}" stroke-width="1.5"/>
  <rect x="24" y="24" width="10" height="702" fill="${accent}"/>

  <text x="72" y="104" font-family="'Courier New', monospace" font-size="20" letter-spacing="5" fill="${muted}">ARSIP PROYEK / ${n}</text>
  <text x="1128" y="104" text-anchor="end" font-family="'Courier New', monospace" font-size="20" letter-spacing="4" fill="${muted}">${year}</text>

  <text x="1128" y="700" text-anchor="end" font-family="Georgia, 'Times New Roman', serif" font-size="420" fill="${ink}" opacity="0.055">${n}</text>

  <line x1="72" y1="470" x2="1128" y2="470" stroke="${line}" stroke-width="1"/>

  <text x="72" y="570" font-family="Georgia, 'Times New Roman', serif" font-size="82" fill="${ink}">${esc(title)}</text>
  <text x="72" y="626" font-family="'Courier New', monospace" font-size="24" fill="${muted}">${esc(subtitle)}</text>

  <text x="72" y="690" font-family="'Courier New', monospace" font-size="20" letter-spacing="2" fill="${accent}">${esc(stack)}</text>
</svg>`;

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <style>
    .bg { fill: #f7f6f2; }
    .fg { fill: #111827; }
    @media (prefers-color-scheme: dark) {
      .bg { fill: #0f0f0f; }
      .fg { fill: #f7f6f2; }
    }
  </style>
  <rect class="bg" width="64" height="64"/>
  <rect class="fg" x="6" y="6" width="52" height="52" fill="none" stroke-width="2"/>
  <text class="fg" x="32" y="43" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="28" font-weight="600">RN</text>
</svg>`;

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${paper}"/>
  <rect x="32" y="32" width="1136" height="566" fill="none" stroke="${ink}" stroke-width="1.5"/>
  <rect x="32" y="32" width="12" height="566" fill="${accent}"/>

  <text x="88" y="118" font-family="'Courier New', monospace" font-size="20" letter-spacing="5" fill="${muted}">WEB DEVELOPER PORTFOLIO</text>
  <text x="1112" y="118" text-anchor="end" font-family="'Courier New', monospace" font-size="20" letter-spacing="4" fill="${muted}">2026</text>

  <line x1="88" y1="160" x2="1112" y2="160" stroke="${line}" stroke-width="1"/>

  <text x="88" y="300" font-family="Georgia, 'Times New Roman', serif" font-size="92" fill="${ink}">Rayhan Nurahman</text>
  <text x="88" y="370" font-family="'Courier New', monospace" font-size="28" fill="${accent}">FREELANCE WEB DEVELOPER</text>
  <text x="88" y="428" font-family="Georgia, 'Times New Roman', serif" font-size="32" fill="${muted}">Company profile, katalog produk, dan situs layanan.</text>

  <line x1="88" y1="500" x2="1112" y2="500" stroke="${line}" stroke-width="1"/>
  <text x="88" y="548" font-family="'Courier New', monospace" font-size="18" letter-spacing="1" fill="${muted}">portfolio.rayhannurahman.workers.dev</text>
  <text x="1112" y="548" text-anchor="end" font-family="'Courier New', monospace" font-size="20" letter-spacing="2" fill="${muted}">KABUPATEN BEKASI, ID</text>
</svg>`;

const ogProject = ({ n, title, subtitle, stack, year }) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${paper}"/>
  <rect x="32" y="32" width="1136" height="566" fill="none" stroke="${ink}" stroke-width="1.5"/>
  <rect x="32" y="32" width="12" height="566" fill="${accent}"/>

  <text x="88" y="118" font-family="'Courier New', monospace" font-size="20" letter-spacing="5" fill="${muted}">STUDI KASUS / ${n}</text>
  <text x="1112" y="118" text-anchor="end" font-family="'Courier New', monospace" font-size="20" letter-spacing="4" fill="${muted}">${year}</text>

  <line x1="88" y1="160" x2="1112" y2="160" stroke="${line}" stroke-width="1"/>

  <text x="88" y="296" font-family="Georgia, 'Times New Roman', serif" font-size="76" fill="${ink}">${esc(title)}</text>
  <text x="88" y="356" font-family="'Courier New', monospace" font-size="26" fill="${muted}">${esc(subtitle)}</text>
  <text x="88" y="424" font-family="'Courier New', monospace" font-size="20" letter-spacing="2" fill="${accent}">${esc(stack)}</text>

  <line x1="88" y1="500" x2="1112" y2="500" stroke="${line}" stroke-width="1"/>
  <text x="88" y="548" font-family="'Courier New', monospace" font-size="18" letter-spacing="1" fill="${muted}">portfolio.rayhannurahman.workers.dev</text>
  <text x="1112" y="548" text-anchor="end" font-family="'Courier New', monospace" font-size="20" letter-spacing="2" fill="${muted}">KABUPATEN BEKASI, ID</text>
</svg>`;

await mkdir("public/covers", { recursive: true });
await mkdir("public/og", { recursive: true });

for (const project of projects) {
  await writeFile(`public/covers/${project.slug}.svg`, cover(project), "utf8");
}

await writeFile("public/favicon.svg", favicon, "utf8");

const iconBuffer = Buffer.from(favicon);
await sharp(iconBuffer).resize(180, 180).png().toFile("public/apple-touch-icon.png");

const ogBuffer = Buffer.from(og);
await sharp(ogBuffer).png({ quality: 92 }).toFile("public/og/default.png");

for (const project of projects) {
  const projectOg = Buffer.from(ogProject(project));
  await sharp(projectOg).png({ quality: 92 }).toFile(`public/og/${project.slug}.png`);
}

console.log("Generated covers, favicon, apple-touch-icon, and og images.");
