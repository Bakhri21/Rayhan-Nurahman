# rayhan-portfolio

Situs portfolio pribadi Rayhan Nurahman: arsip proyek, catatan teknis, dan CV.
Dibangun sebagai situs statis dengan Astro, Tailwind CSS 4, dan content
collections. Bahasa Indonesia di root, bahasa Inggris di `/en/`.

## Stack

- **Astro 7** — output statis murni (`dist/`), MDX untuk konten
- **Tailwind CSS 4** via `@tailwindcss/vite` + token CSS di `src/styles/global.css`
- **Content collections** — proyek dan blog divalidasi dengan Zod
- **Fontsource** — Newsreader (serif) dan JetBrains Mono
- **Web3Forms** — form kontak tanpa backend
- Tanpa database, CMS, atau API route

## Menjalankan

Butuh Node 22.12 atau lebih baru.

```bash
npm install
cp .env.example .env   # Windows: copy .env.example .env
npm run dev            # http://localhost:4321
```

Perintah lain:

```bash
npm run check     # type check Astro + TypeScript
npm run build     # build statis ke dist/
npm run preview   # pratinjau hasil build
npm run assets    # regenerate cover SVG, favicon, dan OG PNG
npm run deploy    # deploy dist/ ke Cloudflare Workers (butuh wrangler login)
```

## Struktur

```text
src/
  components/        komponen UI kecil (Header, SEO, ProjectRow, dst.)
  content/
    projects/id/     studi kasus proyek, bahasa Indonesia
    projects/en/     terjemahan Inggris (hanya yang sudah ada)
    blog/id/         catatan bahasa Indonesia
    blog/en/         catatan bahasa Inggris
  i18n/              dictionary UI dan helper path/tanggal
  layouts/           BaseLayout (head, tema, header, footer)
  pages/             rute ID di root, rute EN di pages/en/
  views/             komponen halaman yang dipakai kedua bahasa
  styles/            token, prose, dan aturan print
scripts/             generator aset (sharp)
public/              favicon, cover SVG, OG image, _headers
wrangler.jsonc       konfigurasi Cloudflare Workers Static Assets
```

Rute dinamis proyek dan blog memakai `translationKey` untuk mencari pasangan
terjemahan. Halaman EN hanya dibuat jika file terjemahannya ada, sehingga tidak
ada halaman kosong dan `hreflang` selalu menunjuk pasangan yang valid.

## Menambah konten

Proyek baru: buat file di `src/content/projects/id/` dengan frontmatter sesuai
`src/content.config.ts`, lalu tambahkan terjemahan di `src/content/projects/en/`
dengan `translationKey` yang sama bila tersedia. Slug diambil dari nama file.

Field penting:

| Field            | Keterangan                                      |
| ---------------- | ----------------------------------------------- |
| `lang`           | `id` atau `en`                                  |
| `translationKey` | penghubung versi ID dan EN, harus sama          |
| `title`, `year`  | judul dan tahun proyek                          |
| `stack`          | array teknologi                                 |
| `tags`           | `web`, `simulation`, `backend`, atau `tool`     |
| `featured`       | tampil di beranda jika `true`                   |
| `cover`          | path aset di `public/`, misalnya `/covers/x.svg`|
| `ogImage`        | PNG 1200×630 untuk preview sosial, misalnya `/og/x.png` |
| `links.demo`     | hanya diisi jika URL benar-benar tersedia       |
| `draft`          | `true` menyembunyikan konten dari build         |

Blog memakai skema serupa dengan `pubDate` dan `summary`. Jangan mengarang URL
demo/repo: biarkan `links` kosong dan halaman akan menampilkan catatan arsip.

Untuk cover proyek baru, tambahkan entri di `scripts/generate-assets.mjs` lalu
jalankan `npm run assets`. Script yang sama membuat OG PNG 1200×630 di
`public/og/`; isi `ogImage` di frontmatter dengan path PNG tersebut.

## Environment

| Variabel              | Wajib | Fungsi                                              |
| --------------------- | ----- | --------------------------------------------------- |
| `PUBLIC_SITE_URL`     | tidak | URL absolut untuk canonical, sitemap, RSS, OG        |
| `PUBLIC_WEB3FORMS_KEY`| tidak | access key Web3Forms; tanpa ini form jadi fallback email |

`PUBLIC_SITE_URL` default ke `https://rayhannurahman.my.id`.
Ganti nilainya saat domain berubah; nilai ini di-inline saat build, jadi
perubahan environment butuh build dan deploy ulang.

## Deploy ke Cloudflare Workers

Repo terhubung ke Cloudflare lewat Workers Builds. Konfigurasi statis ada di
`wrangler.jsonc`:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Output: `dist/`
- Node: `.nvmrc` (22)

`assets.not_found_handling` diset ke `404-page`, sehingga Cloudflare menyajikan
`404.html` terdekat untuk URL yang tidak ada. Build hook di `astro.config.mjs`
menyalin `en/404/index.html` menjadi `en/404.html` agar `/en/*` yang tidak
ditemukan tetap berbahasa Inggris tanpa JavaScript.

Header keamanan ada di `public/_headers` dan ikut tersalin ke `dist/`. Cache,
kompresi, dan Etag ditangani Cloudflare; tidak perlu cache rule tambahan.

Domain produksi `https://rayhannurahman.my.id` sudah terhubung ke Worker lewat
custom domain Cloudflare. Pastikan `PUBLIC_SITE_URL` di environment build
bernilai sama, lalu redeploy agar canonical, sitemap, RSS, dan OG ikut berubah.

Cloudflare Web Analytics aktif lewat beacon di `src/layouts/BaseLayout.astro`.
Token-nya bukan rahasia; jika site di dashboard diganti, perbarui token di file
tersebut.

## Sebelum rilis

- `npm run check`, `npm run build`, dan `npm run check:links` bersih
- Form kontak terkirim (isi `PUBLIC_WEB3FORMS_KEY`)
- Sitemap di `/sitemap-index.xml`, robots menunjuk ke sana
- Tidak ada tautan internal yang 404
- Cek `/cv/` lalu tombol print/save PDF
- Uji light/dark, keyboard, dan kedua bahasa
