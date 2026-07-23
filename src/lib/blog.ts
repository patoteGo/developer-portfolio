import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"blog">;

/** Published posts, newest first. */
export async function getPublishedPosts(): Promise<Post[]> {
  return (await getCollection("blog"))
    .filter((post) => post.data.status === "published")
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Reading time from the raw body — 200 words/minute, at least one minute. */
export function readingTime(body: string | undefined): string {
  const words = (body ?? "").split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

/** Freeform taxonomy values become URL-safe path segments. */
export function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/\s+/g, "-");
}
