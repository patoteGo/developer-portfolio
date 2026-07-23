import matter from "gray-matter";
//#region src/lib/github.ts
/** Parse every Post from a transport into a plain RepoPost[]. */
async function readPosts(transport) {
	const slugs = await transport.listFiles();
	const posts = [];
	for (const slug of slugs) {
		const { data } = matter(await transport.readFile(slug));
		posts.push({
			slug,
			title: String(data.title ?? slug),
			status: data.status === "published" ? "published" : "draft",
			date: data.date instanceof Date ? data.date.toISOString() : String(data.date ?? ""),
			summary: String(data.summary ?? ""),
			category: String(data.category ?? "Uncategorized"),
			tags: Array.isArray(data.tags) ? data.tags.map(String) : []
		});
	}
	return posts;
}
/** Only the Draft Posts (Model A: drafts are never in the public build). */
async function readDrafts(transport) {
	return (await readPosts(transport)).filter((post) => post.status === "draft");
}
var REPO = process.env.GITHUB_REPO ?? "patoteGo/developer-portfolio";
var BRANCH = process.env.GITHUB_BRANCH ?? "main";
var CONTENT_PATH = "src/content/blog";
function authHeaders() {
	const token = process.env.GITHUB_TOKEN;
	if (!token) throw new Error("GITHUB_TOKEN is not set");
	return {
		authorization: `Bearer ${token}`,
		accept: "application/vnd.github+json",
		"X-GitHub-Api-Version": "2022-11-28"
	};
}
var GitHubTransport = class {
	async listFiles() {
		const res = await fetch(`https://api.github.com/repos/${REPO}/contents/${CONTENT_PATH}?ref=${BRANCH}`, { headers: authHeaders() });
		if (!res.ok) throw new Error(`GitHub list contents failed: ${res.status}`);
		return (await res.json()).filter((entry) => entry.type === "file" && entry.name.endsWith(".md")).map((entry) => entry.name.replace(/\.md$/, ""));
	}
	async readFile(slug) {
		const res = await fetch(`https://raw.githubusercontent.com/${REPO}/${BRANCH}/${CONTENT_PATH}/${slug}.md`, { headers: authHeaders() });
		if (!res.ok) throw new Error(`GitHub read file failed: ${res.status}`);
		return res.text();
	}
};
//#endregion
export { readDrafts as n, readPosts as r, GitHubTransport as t };
