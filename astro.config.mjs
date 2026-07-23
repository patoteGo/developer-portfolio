import tailwindcss from "@tailwindcss/vite";
import vercel from "@astrojs/vercel";
import preact from "@astrojs/preact";
import { unified } from "@astrojs/markdown-remark";
import remarkGfm from "remark-gfm";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { defineConfig } from "astro/config";

// ponytail: allow Shiki's inline styles; the default schema still strips
// <script> and on* handlers (the real XSS vector). style-based attacks are
// CSS-only (no script execution) — acceptable for a single-author blog.
const sanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    "*": [...(defaultSchema.attributes["*"] ?? []), "style", "className"],
  },
};

export default defineConfig({
  site: "https://patriciogonzalez.dev",
  output: "static",
  adapter: vercel(),
  integrations: [preact()],
  markdown: {
    syntaxHighlight: "shiki",
    shikiConfig: { theme: "github-dark" },
    processor: unified({
      remarkPlugins: [remarkGfm],
      rehypePlugins: [[rehypeSanitize, sanitizeSchema]],
    }),
  },
  build: {
    inlineStylesheets: "always",
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
