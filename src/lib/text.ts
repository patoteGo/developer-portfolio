/** Pure text helpers — no Astro imports, so they are safe to load in tests. */

/** Freeform taxonomy values become URL-safe path segments. */
export function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/\s+/g, "-");
}

/** Reading time from the raw body — 200 words/minute, at least one minute. */
export function readingTime(body: string | undefined): string {
  const words = (body ?? "").split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}
