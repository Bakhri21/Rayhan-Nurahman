import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getCollection } from "astro:content";
import { localizePath } from "../../i18n/utils";
import { slugOf } from "../../lib/content";

export async function GET(context: APIContext) {
  const posts = (
    await getCollection("blog", ({ data }) => data.lang === "en" && !data.draft)
  ).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

  return rss({
    title: "Notes — Rayhan Nurahman",
    description:
      "Notes on architecture, simulation, and the technical decisions behind web systems.",
    site: context.site ?? "https://portfolio.rayhannurahman.workers.dev",
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.summary,
      link: localizePath(`/blog/${slugOf(post)}/`, "en"),
      categories: post.data.tags,
    })),
    customData: "<language>en-US</language>",
  });
}
