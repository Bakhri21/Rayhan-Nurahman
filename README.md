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
npm run assets    # regenerate cover SVG, favicon, dan OG image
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
public/              favicon, cover SVG, OG image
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
| `links.demo`     | hanya diisi jika URL benar-benar tersedia       |
| `draft`          | `true` menyembunyikan konten dari build         |

Blog memakai skema serupa dengan `pubDate` dan `summary`. Jangan mengarang URL
demo/repo: biarkan `links` kosong dan halaman akan menampilkan catatan arsip.

Untuk cover proyek baru, tambahkan entri di `scripts/generate-assets.mjs` lalu
jalankan `npm run assets`.

## Environment

| Variabel              | Wajib | Fungsi                                              |
| --------------------- | ----- | --------------------------------------------------- |
| `PUBLIC_SITE_URL`     | tidak | URL absolut untuk canonical, sitemap, RSS, OG        |
| `PUBLIC_WEB3FORMS_KEY`| tidak | access key Web3Forms; tanpa ini form jadi fallback email |

`PUBLIC_SITE_URL` default ke `https://rayhannurahman.dev`. Ganti nilainya saat
domain berubah; tidak ada URL absolut yang di-hardcode di halaman.

## Deploy ke Vercel

1. Push repo ke GitHub.
2. Import di Vercel: framework **Astro**, build `npm run build`, output `dist`.
3. Set `PUBLIC_SITE_URL` dan `PUBLIC_WEB3FORMS_KEY` di Project Settings → Environment Variables.
4. Hubungkan domain, lalu arahkan DNS ke Vercel.
5. Setiap push ke `main` jadi production; pull request mendapat preview URL.

Analytics belum dipasang agar build tetap portabel. Jika ingin Vercel Analytics
dan Speed Insights, tambahkan paketnya dan komponennya di `BaseLayout`, lalu
hapus lagi saat pindah hosting.

### Pindah ke Cloudflare Pages

Project ini tidak memakai `vercel.json` atau API khusus Vercel. Di Cloudflare
Pages, set build command `npm run build`, output `dist`, dan environment variable
yang sama. Tidak ada rewrite yang dibutuhkan.

## Sebelum rilis

- `npm run check` dan `npm run build` bersih
- Form kontak terkirim (isi `PUBLIC_WEB3FORMS_KEY`)
- Sitemap di `/sitemap-index.xml`, robots menunjuk ke sana
- Tidak ada tautan internal yang 404
- Cek `/cv/` lalu tombol print/save PDF
- Uji light/dark, keyboard, dan kedua bahasa
