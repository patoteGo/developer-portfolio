import { getCollection, type CollectionEntry } from "astro:content";

export { readingTime, slugify } from "./text";

export type Post = CollectionEntry<"blog">;

/** Published posts, newest first. */
export async function getPublishedPosts(): Promise<Post[]> {
  return (await getCollection("blog"))
    .filter((post) => post.data.status === "published")
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
