import assert from "node:assert/strict";
import test from "node:test";

const { readPosts, readDrafts } = await import("../src/lib/github.ts");

// A fake transport returns canned markdown — no network, no token needed.
function fakeTransport(files) {
  return {
    async listFiles() {
      return Object.keys(files);
    },
    async readFile(slug) {
      return files[slug];
    },
  };
}

const files = {
  "hello-world":
    "---\ntitle: Hello world\nstatus: published\ndate: 2025-01-15\nsummary: First.\ncategory: Notes\ntags: [intro, astro]\n---\n\n# Hello",
  "secret-draft":
    "---\ntitle: Secret\ndate: 2025-01-20\nstatus: draft\nsummary: Hidden.\ncategory: Notes\ntags: [wip]\n---\n\nDraft body",
};

test("readPosts parses frontmatter for every file", async () => {
  const posts = await readPosts(fakeTransport(files));
  const bySlug = Object.fromEntries(posts.map((p) => [p.slug, p]));
  assert.equal(bySlug["hello-world"].title, "Hello world");
  assert.equal(bySlug["hello-world"].status, "published");
  assert.equal(bySlug["hello-world"].category, "Notes");
  assert.deepEqual(bySlug["hello-world"].tags, ["intro", "astro"]);
  assert.equal(bySlug["secret-draft"].status, "draft");
});

test("a Post missing status defaults to draft", async () => {
  const posts = await readPosts(
    fakeTransport({ "no-status": "---\ntitle: No status\ndate: 2025-01-01\nsummary: x\ncategory: Notes\ntags: []\n---\n\nbody" }),
  );
  assert.equal(posts[0].status, "draft");
});

test("readDrafts returns only Drafts", async () => {
  const drafts = await readDrafts(fakeTransport(files));
  assert.equal(drafts.length, 1);
  assert.equal(drafts[0].slug, "secret-draft");
});
