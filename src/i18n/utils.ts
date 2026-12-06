import { defaultLang, ui, type Lang } from "./ui";

export { defaultLang, ui };
export type { Lang };

export function getLangFromUrl(url: URL): Lang {
  return url.pathname === "/en" || url.pathname.startsWith("/en/") ? "en" : "id";
}

export function useTranslations(lang: Lang) {
  return ui[lang];
}

export function localizePath(path: string, lang: Lang): string {
  const clean = path.startsWith("/") ? path : `/${path}`;

  if (lang === defaultLang) {
    return clean;
  }

  return clean === "/" ? "/en/" : `/en${clean}`;
}

export function stripLanguagePrefix(path: string): string {
  if (path === "/en" || path === "/en/") {
    return "/";
  }

  return path.replace(/^\/en(?=\/)/, "");
}

export function localeTag(lang: Lang): string {
  return lang === "id" ? "id-ID" : "en-US";
}

export function htmlLang(lang: Lang): string {
  return lang;
}

export function formatDate(date: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function readingTime(body: string): number {
  const words = body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}
