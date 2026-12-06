import type { CollectionEntry } from "astro:content";
import { readingTime } from "../i18n/utils";

export function slugOf(entry: { id: string }): string {
  return entry.id.split("/").pop() ?? entry.id;
}

export function readingMinutes(entry: CollectionEntry<"blog">): number {
  const body = (entry as CollectionEntry<"blog"> & { body?: string }).body ?? "";
  return readingTime(body);
}
