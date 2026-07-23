import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

// With the Vercel adapter, Astro splits build output: dist/client/ (static) + dist/server/ (functions).
const DIST = "dist/client";
const html = await readFile(`${DIST}/index.html`, "utf8");

test("builds the complete portfolio as static HTML", () => {
  assert.match(html, /<title>Patricio Gonzalez — Software Engineer<\/title>/);
  assert.match(html, /id="work"/);
  assert.match(html, /id="writing"/);
  assert.match(html, /id="about"/);
  assert.match(html, /id="contact"/);
});

test("ships no client-side JavaScript", () => {
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc=/i);
  assert.doesNotMatch(html, /data-astro-cid/);
});

test("uses the production domain for discovery metadata", () => {
  assert.match(html, /https:\/\/patriciogonzalez\.dev\//);
  assert.match(html, /property="og:image"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
});
