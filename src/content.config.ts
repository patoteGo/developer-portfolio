import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Post collection. The URL slug is the file's name stem (the collection entry id);
// there is no separate slug field. status gates public visibility (ADR-0001).
const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    status: z.enum(["published", "draft"]),
    date: z.coerce.date(),
    summary: z.string(),
    category: z.string(),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { blog };
