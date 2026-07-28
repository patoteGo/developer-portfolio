import assert from "node:assert/strict";
import test from "node:test";

const {
  readPosts,
  readDrafts,
  serializePost,
  savePost,
  deletePost,
  uploadImage,
  listCategories,
  renameCategory,
} = await import("../src/lib/github.ts");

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
    fakeTransport({
      "no-status":
        "---\ntitle: No status\ndate: 2025-01-01\nsummary: x\ncategory: Notes\ntags: []\n---\n\nbody",
    }),
  );
  assert.equal(posts[0].status, "draft");
});

test("readDrafts returns only Drafts", async () => {
  const drafts = await readDrafts(fakeTransport(files));
  assert.equal(drafts.length, 1);
  assert.equal(drafts[0].slug, "secret-draft");
});

// A writable in-memory transport for save/delete/asset tests (no network, no token).
function memoryTransport(initial = {}) {
  const store = { ...initial };
  const assets = {}; // filename -> base64 (kept for the uploadImage assertion)
  const assetMeta = {}; // filename -> { sha, size }
  return {
    _store: store,
    _assets: assets,
    _assetMeta: assetMeta,
    async listFiles() {
      return Object.keys(store);
    },
    async readFile(slug) {
      return store[slug] ?? "";
    },
    async stat(slug) {
      return store[slug] !== undefined
        ? { exists: true, sha: `sha-${slug}` }
        : { exists: false };
    },
    async writeFile(slug, content) {
      store[slug] = content;
    },
    async writeAsset(filename, contentBase64) {
      assets[filename] = contentBase64;
      assetMeta[filename] = {
        sha: `sha-${filename}`,
        size: contentBase64.length,
      };
    },
    async deleteFile(slug) {
      delete store[slug];
    },
    async listAssets() {
      return Object.entries(assetMeta)
        .map(([name, m]) => ({
          name,
          sha: m.sha,
          size: m.size,
          url: `/images/posts/${name}`,
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
    },
    async deleteAsset(filename) {
      delete assets[filename];
      delete assetMeta[filename];
    },
  };
}

test("serializePost writes the agreed frontmatter and the body", () => {
  const md = serializePost({
    slug: "x",
    title: "T",
    status: "draft",
    date: "2025-02-01",
    summary: "S",
    category: "Notes",
    tags: ["a", "b"],
    body: "# Hello\n\nBody.",
  });
  assert.match(md, /title: T\n/);
  assert.match(md, /status: draft\n/);
  assert.match(md, /date:.*2025-02-01/);
  assert.match(md, /category: Notes\n/);
  assert.match(md, /- a\n/);
  assert.match(md, /- b\n/);
  assert.match(md, /# Hello/);
  assert.match(md, /Body\./);
});

test("savePost creates a new Post with a collision-free slug", async () => {
  const t = memoryTransport({ "hello-world": "exists" });
  const result = await savePost(
    {
      slug: "",
      title: "Hello World",
      status: "draft",
      date: "2025-02-01",
      summary: "S",
      category: "Notes",
      tags: [],
      body: "Body",
    },
    t,
  );
  assert.equal(result.created, true);
  assert.equal(result.slug, "hello-world-2"); // "hello-world" was taken
  assert.match(t._store["hello-world-2"], /title: Hello World/);
});

test("savePost updates an existing Post in place when given existingSlug", async () => {
  const t = memoryTransport({
    "my-post": serializePost({
      slug: "my-post",
      title: "Old",
      status: "draft",
      date: "2025-01-01",
      summary: "",
      category: "Notes",
      tags: [],
      body: "old",
    }),
  });
  const result = await savePost(
    {
      slug: "my-post",
      title: "New title",
      status: "published",
      date: "2025-02-02",
      summary: "S",
      category: "Notes",
      tags: ["x"],
      body: "new body",
    },
    t,
    "my-post",
  );
  assert.equal(result.created, false);
  assert.equal(result.slug, "my-post");
  assert.match(t._store["my-post"], /title: New title/);
  assert.match(t._store["my-post"], /status: published/);
});

test("deletePost removes a Post and is idempotent", async () => {
  const t = memoryTransport({ gone: "x" });
  await deletePost("gone", t);
  assert.equal("gone" in t._store, false);
  await deletePost("gone", t); // second call must not throw
});

test("uploadImage writes the asset under a safe unique name and returns its URL", async () => {
  const t = memoryTransport();
  const { url, filename } = await uploadImage("My Photo.PNG", "BASE64", t);
  assert.match(filename, /^\d+-my-photo\.png$/);
  assert.equal(t._assets[filename], "BASE64");
  assert.equal(url, `/images/posts/${filename}`);
});

test("listCategories groups posts and counts Published per category", async () => {
  const cats = await listCategories(fakeTransport(files));
  const byName = Object.fromEntries(cats.map((c) => [c.name, c]));
  assert.equal(byName["Notes"].count, 2); // hello-world + secret-draft
  assert.equal(byName["Notes"].published, 1); // only hello-world is published
  assert.equal(cats[0].name, "Notes"); // most posts first
});

test("renameCategory rewrites the category on every matching Post", async () => {
  const t = memoryTransport({ ...files });
  const changed = await renameCategory("Notes", "Field Notes", t);
  assert.equal(changed, 2);
  const posts = await readPosts(t);
  assert.ok(posts.every((p) => p.category === "Field Notes"));
  // body survives the round-trip
  assert.match(t._store["hello-world"], /# Hello/);
});

test("listAssets and deleteAsset track media through the transport", async () => {
  const t = memoryTransport();
  await t.writeAsset("a.png", "QUFB");
  await t.writeAsset("b.png", "QkJC");
  let assets = await t.listAssets();
  assert.equal(assets.length, 2);
  assert.equal(assets[0].name, "a.png"); // sorted
  assert.equal(assets[0].url, "/images/posts/a.png");

  await t.deleteAsset("a.png", assets[0].sha);
  assets = await t.listAssets();
  assert.equal(assets.length, 1);
  assert.equal(assets[0].name, "b.png");
});
