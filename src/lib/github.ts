import matter from "gray-matter";

export interface RepoPost {
  slug: string;
  title: string;
  status: "published" | "draft";
  date: string;
  summary: string;
  category: string;
  tags: string[];
}

/**
 * How the server reaches the content files. The production impl talks to the
 * GitHub API; tests pass a fake so the parse/filter logic runs without network.
 */
export interface Transport {
  listFiles(): Promise<string[]>; // slugs (filenames without .md)
  readFile(slug: string): Promise<string>; // raw markdown
}

/** Parse every Post from a transport into a plain RepoPost[]. */
export async function readPosts(transport: Transport): Promise<RepoPost[]> {
  const slugs = await transport.listFiles();
  const posts: RepoPost[] = [];
  for (const slug of slugs) {
    const raw = await transport.readFile(slug);
    const { data } = matter(raw);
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

/** Only the Draft Posts (Model A: drafts are never in the public build). */
export async function readDrafts(transport: Transport): Promise<RepoPost[]> {
  return (await readPosts(transport)).filter((post) => post.status === "draft");
}

// --- production transport: reads the repo via the GitHub API (token server-side) ---

const REPO = process.env.GITHUB_REPO ?? "patoteGo/developer-portfolio";
const BRANCH = process.env.GITHUB_BRANCH ?? "main";
const CONTENT_PATH = "src/content/blog";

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
    const res = await fetch(
      `https://raw.githubusercontent.com/${REPO}/${BRANCH}/${CONTENT_PATH}/${slug}.md`,
      { headers: authHeaders() },
    );
    if (!res.ok) throw new Error(`GitHub read file failed: ${res.status}`);
    return res.text();
  }
}
