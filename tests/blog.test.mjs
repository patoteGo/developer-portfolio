import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import test from "node:test";

const exists = (path) => access(path).then(() => true, () => false);

test("the blog listing shows Published posts and no Drafts", async () => {
  const html = await readFile("dist/blog/index.html", "utf8");
  assert.match(html, /Hello world/);
  assert.doesNotMatch(html, /Secret draft/);
});

test("a Published post gets a page; a Draft does not", async () => {
  assert.equal(await exists("dist/blog/hello-world/index.html"), true);
  assert.equal(await exists("dist/blog/secret-draft/index.html"), false);
});

test("a published post renders its markdown, a code block, and a reading time", async () => {
  const html = await readFile("dist/blog/hello-world/index.html", "utf8");
  assert.match(html, /Hello world/);
  assert.match(html, /<pre|<code/i);
  assert.match(html, /1 min read/); // short body -> one minute
});

test("raw HTML is sanitized out of rendered posts", async () => {
  const html = await readFile("dist/blog/hello-world/index.html", "utf8");
  assert.doesNotMatch(html, /<script/i); // the <script>alert(1)</script> attempt is stripped
});

test("no Draft content leaks anywhere in the public build", async () => {
  for (const path of ["dist/blog/index.html", "dist/blog/hello-world/index.html"]) {
    const html = await readFile(path, "utf8");
    assert.doesNotMatch(html, /Secret draft/);
    assert.doesNotMatch(html, /Draft content that must not/);
  }
});

test("blog pages ship no client-side JavaScript", async () => {
  for (const path of ["dist/blog/index.html", "dist/blog/hello-world/index.html"]) {
    const html = await readFile(path, "utf8");
    assert.doesNotMatch(html, /<script\b[^>]*\bsrc=/i);
  }
});

test("the homepage Writing teaser shows live Published posts, not placeholders", async () => {
  const html = await readFile("dist/index.html", "utf8");
  assert.match(html, /Hello world/);
  assert.match(html, /\/blog\/hello-world/);
  assert.doesNotMatch(html, /FIELD NOTE/);
});

test("Category and Tag filter pages exist and contain the matching post", async () => {
  const byCategory = await readFile("dist/blog/category/notes/index.html", "utf8");
  assert.match(byCategory, /Hello world/);
  const byTag = await readFile("dist/blog/tag/intro/index.html", "utf8");
  assert.match(byTag, /Hello world/);
});
