import { defineCollection, type CollectionEntry } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const projects = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/projects" }),
  schema: z.object({
    lang: z.enum(["id", "en"]),
    translationKey: z.string(),
    title: z.string(),
    year: z.number(),
    role: z.string(),
    stack: z.array(z.string()),
    summary: z.string(),
    tags: z.array(z.enum(["web", "simulation", "backend", "tool"])).default([]),
    order: z.number().default(0),
    featured: z.boolean().default(false),
    cover: z.string().optional(),
    ogImage: z.string().optional(),
    links: z
      .object({
        demo: z.url().optional(),
        repo: z.url().optional(),
      })
      .default({}),
    draft: z.boolean().default(false),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
  schema: z.object({
    lang: z.enum(["id", "en"]),
    translationKey: z.string(),
    title: z.string(),
    summary: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, blog };

export type ProjectEntry = CollectionEntry<"projects">;
export type BlogEntry = CollectionEntry<"blog">;
