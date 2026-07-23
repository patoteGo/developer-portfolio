import matter from "gray-matter";
import { slugify } from "./text";

export interface RepoPost {
  slug: string;
  title: string;
  status: "published" | "draft";
  date: string;
  summary: string;
  category: string;
  tags: string[];
}

/** What the editor submits. */
export interface PostInput {
  slug: string; // desired slug (may be empty; derived from title on create)
  title: string;
  status: "published" | "draft";
  date: string;
  summary: string;
  category: string;
  tags: string[];
  body: string;
}

/**
 * How the server reaches the content files. Production talks to the GitHub API;
 * tests pass a fake so parse/save/delete logic runs without network.
 */
export interface Transport {
  listFiles(): Promise<string[]>;
  readFile(slug: string): Promise<string>;
  stat(slug: string): Promise<{ exists: boolean; sha?: string }>;
  writeFile(slug: string, content: string, sha?: string): Promise<void>;
  writeAsset(filename: string, contentBase64: string): Promise<void>;
  deleteFile(slug: string, sha: string): Promise<void>;
}

// --- read ---

export async function readPosts(transport: Transport): Promise<RepoPost[]> {
  const slugs = await transport.listFiles();
  const posts: RepoPost[] = [];
  for (const slug of slugs) {
    const { data } = matter(await transport.readFile(slug));
    posts.push({
      slug,
      title: String(data.title ?? slug),
      status: data.status === "published" ? "published" : "draft",
      date: data.date instanceof Date ? data.date.toISOString() : String(data.date ?? ""),
      summary: String(data.summary ?? ""),
      category: String(data.category ?? "Uncategorized"),
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    });
  }
  return posts;
}

export async function readDrafts(transport: Transport): Promise<RepoPost[]> {
  return (await readPosts(transport)).filter((post) => post.status === "draft");
}

// --- write ---

/** Serialize a Post to markdown with the agreed frontmatter. */
export function serializePost(input: PostInput): string {
  return matter.stringify(`${input.body.trim()}\n`, {
    title: input.title,
    status: input.status,
    date: input.date,
    summary: input.summary,
    category: input.category,
    tags: input.tags,
  });
}

/** Find a slug that does not collide with an existing Post. */
export async function uniqueSlug(desired: string, transport: Transport): Promise<string> {
  const base = slugify(desired) || "post";
  let candidate = base;
  let suffix = 2;
  while ((await transport.stat(candidate)).exists) candidate = `${base}-${suffix++}`;
  return candidate;
}

export interface SaveResult {
  slug: string;
  created: boolean;
}

/**
 * Save a Post. With no existingSlug it creates (deriving a collision-free slug);
 * with an existingSlug it updates that Post in place (slug is immutable on edit).
 */
export async function savePost(
  input: PostInput,
  transport: Transport,
  existingSlug?: string,
): Promise<SaveResult> {
  const slug = existingSlug ?? (await uniqueSlug(input.slug || input.title, transport));
  const content = serializePost({ ...input, slug });
  const stat = await transport.stat(slug);
  await transport.writeFile(slug, content, stat.sha);
  return { slug, created: !stat.exists };
}

/** Delete a Post. Idempotent: a no-op if it does not exist. */
export async function deletePost(slug: string, transport: Transport): Promise<void> {
  const stat = await transport.stat(slug);
  if (stat.exists) await transport.deleteFile(slug, stat.sha ?? "");
}

// --- images: stored in the repo's public assets, served at /images/posts/... ---

/** A safe, unique filename for an uploaded image (timestamp-prefixed). */
export function assetFilename(originalName: string): string {
  const safe = originalName
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const ext = safe.match(/\.([a-z0-9]+)$/)?.[1] ?? "bin";
  const base = safe.replace(/\.[a-z0-9]+$/, "") || "image";
  return `${Date.now()}-${base}.${ext}`;
}

export const ASSET_URL_PREFIX = "/images/posts";

export function assetUrl(filename: string): string {
  return `${ASSET_URL_PREFIX}/${filename}`;
}

/** Commit an image to the repo and return its public URL. */
export async function uploadImage(
  originalName: string,
  contentBase64: string,
  transport: Transport,
): Promise<{ filename: string; url: string }> {
  const filename = assetFilename(originalName);
  await transport.writeAsset(filename, contentBase64);
  return { filename, url: assetUrl(filename) };
}

// --- production transport: GitHub API (token server-side) ---

const REPO = process.env.GITHUB_REPO ?? "patoteGo/developer-portfolio";
const BRANCH = process.env.GITHUB_BRANCH ?? "main";
const CONTENT_PATH = "src/content/blog";
const ASSET_PATH = "public/images/posts";
const fileUrl = (slug: string) =>
  `https://api.github.com/repos/${REPO}/contents/${CONTENT_PATH}/${slug}.md`;
const assetFileUrl = (filename: string) =>
  `https://api.github.com/repos/${REPO}/contents/${ASSET_PATH}/${filename}`;

function authHeaders(): Record<string, string> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not set");
  return {
    authorization: `Bearer ${token}`,
    accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

export class GitHubTransport implements Transport {
  async listFiles(): Promise<string[]> {
    const res = await fetch(
      `https://api.github.com/repos/${REPO}/contents/${CONTENT_PATH}?ref=${BRANCH}`,
      { headers: authHeaders() },
    );
    if (!res.ok) throw new Error(`GitHub list contents failed: ${res.status}`);
    const entries = (await res.json()) as Array<{ name: string; type: string }>;
    return entries
      .filter((entry) => entry.type === "file" && entry.name.endsWith(".md"))
      .map((entry) => entry.name.replace(/\.md$/, ""));
  }

  async readFile(slug: string): Promise<string> {
    const res = await fetch(`https://raw.githubusercontent.com/${REPO}/${BRANCH}/${CONTENT_PATH}/${slug}.md`, {
      headers: authHeaders(),
    });
    if (!res.ok) throw new Error(`GitHub read file failed: ${res.status}`);
    return res.text();
  }

  async stat(slug: string): Promise<{ exists: boolean; sha?: string }> {
    const res = await fetch(`${fileUrl(slug)}?ref=${BRANCH}`, { headers: authHeaders() });
    if (res.status === 404) return { exists: false };
    if (!res.ok) throw new Error(`GitHub stat failed: ${res.status}`);
    const { sha } = (await res.json()) as { sha: string };
    return { exists: true, sha };
  }

  async writeFile(slug: string, content: string, sha?: string): Promise<void> {
    const res = await fetch(fileUrl(slug), {
      method: "PUT",
      headers: { ...authHeaders(), "content-type": "application/json" },
      body: JSON.stringify({
        message: `${sha ? "Update" : "Create"} post ${slug}`,
        content: Buffer.from(content, "utf8").toString("base64"),
        branch: BRANCH,
        ...(sha ? { sha } : {}),
      }),
    });
    if (!res.ok) throw new Error(`GitHub write file failed: ${res.status}`);
  }

  async writeAsset(filename: string, contentBase64: string): Promise<void> {
    const res = await fetch(assetFileUrl(filename), {
      method: "PUT",
      headers: { ...authHeaders(), "content-type": "application/json" },
      body: JSON.stringify({
        message: `Upload image ${filename}`,
        content: contentBase64,
        branch: BRANCH,
      }),
    });
    if (!res.ok) throw new Error(`GitHub write asset failed: ${res.status}`);
  }

  async deleteFile(slug: string, sha: string): Promise<void> {
    const res = await fetch(fileUrl(slug), {
      method: "DELETE",
      headers: { ...authHeaders(), "content-type": "application/json" },
      body: JSON.stringify({ message: `Delete post ${slug}`, branch: BRANCH, sha }),
    });
    if (!res.ok) throw new Error(`GitHub delete file failed: ${res.status}`);
  }
}
