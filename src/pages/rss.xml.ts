import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getCollection } from "astro:content";
import { localizePath } from "../i18n/utils";
import { slugOf } from "../lib/content";

export async function GET(context: APIContext) {
  const posts = (
    await getCollection("blog", ({ data }) => data.lang === "id" && !data.draft)
  ).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

  return rss({
    title: "Catatan — Rayhan Nurahman",
    description:
      "Catatan tentang arsitektur, simulasi, dan keputusan teknis di balik sistem web.",
    site: context.site ?? "https://portfolio.rayhannurahman.workers.dev",
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.summary,
      link: localizePath(`/blog/${slugOf(post)}/`, "id"),
      categories: post.data.tags,
    })),
    customData: "<language>id-ID</language>",
  });
}
