import matter from "gray-matter";
//#region src/lib/text.ts
/** Pure text helpers — no Astro imports, so they are safe to load in tests. */
/** Freeform taxonomy values become URL-safe path segments. */
function slugify(value) {
	return value.toLowerCase().trim().replace(/\s+/g, "-");
}
//#endregion
//#region src/lib/github.ts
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
async function readDrafts(transport) {
	return (await readPosts(transport)).filter((post) => post.status === "draft");
}
/** Serialize a Post to markdown with the agreed frontmatter. */
function serializePost(input) {
	return matter.stringify(`${input.body.trim()}\n`, {
		title: input.title,
		status: input.status,
		date: input.date,
		summary: input.summary,
		category: input.category,
		tags: input.tags
	});
}
/** Find a slug that does not collide with an existing Post. */
async function uniqueSlug(desired, transport) {
	const base = slugify(desired) || "post";
	let candidate = base;
	let suffix = 2;
	while ((await transport.stat(candidate)).exists) candidate = `${base}-${suffix++}`;
	return candidate;
}
/**
* Save a Post. With no existingSlug it creates (deriving a collision-free slug);
* with an existingSlug it updates that Post in place (slug is immutable on edit).
*/
async function savePost(input, transport, existingSlug) {
	const slug = existingSlug ?? await uniqueSlug(input.slug || input.title, transport);
	const content = serializePost({
		...input,
		slug
	});
	const stat = await transport.stat(slug);
	await transport.writeFile(slug, content, stat.sha);
	return {
		slug,
		created: !stat.exists
	};
}
/** Delete a Post. Idempotent: a no-op if it does not exist. */
async function deletePost(slug, transport) {
	const stat = await transport.stat(slug);
	if (stat.exists) await transport.deleteFile(slug, stat.sha ?? "");
}
/** A safe, unique filename for an uploaded image (timestamp-prefixed). */
function assetFilename(originalName) {
	const safe = originalName.toLowerCase().replace(/[^a-z0-9.-]+/g, "-").replace(/^-+|-+$/g, "");
	const ext = safe.match(/\.([a-z0-9]+)$/)?.[1] ?? "bin";
	const base = safe.replace(/\.[a-z0-9]+$/, "") || "image";
	return `${Date.now()}-${base}.${ext}`;
}
var ASSET_URL_PREFIX = "/images/posts";
function assetUrl(filename) {
	return `${ASSET_URL_PREFIX}/${filename}`;
}
/** Commit an image to the repo and return its public URL. */
async function uploadImage(originalName, contentBase64, transport) {
	const filename = assetFilename(originalName);
	await transport.writeAsset(filename, contentBase64);
	return {
		filename,
		url: assetUrl(filename)
	};
}
var REPO = process.env.GITHUB_REPO ?? "patoteGo/developer-portfolio";
var BRANCH = process.env.GITHUB_BRANCH ?? "main";
var CONTENT_PATH = "src/content/blog";
var ASSET_PATH = "public/images/posts";
var fileUrl = (slug) => `https://api.github.com/repos/${REPO}/contents/${CONTENT_PATH}/${slug}.md`;
var assetFileUrl = (filename) => `https://api.github.com/repos/${REPO}/contents/${ASSET_PATH}/${filename}`;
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
	async stat(slug) {
		const res = await fetch(`${fileUrl(slug)}?ref=${BRANCH}`, { headers: authHeaders() });
		if (res.status === 404) return { exists: false };
		if (!res.ok) throw new Error(`GitHub stat failed: ${res.status}`);
		const { sha } = await res.json();
		return {
			exists: true,
			sha
		};
	}
	async writeFile(slug, content, sha) {
		const res = await fetch(fileUrl(slug), {
			method: "PUT",
			headers: {
				...authHeaders(),
				"content-type": "application/json"
			},
			body: JSON.stringify({
				message: `${sha ? "Update" : "Create"} post ${slug}`,
				content: Buffer.from(content, "utf8").toString("base64"),
				branch: BRANCH,
				...sha ? { sha } : {}
			})
		});
		if (!res.ok) throw new Error(`GitHub write file failed: ${res.status}`);
	}
	async writeAsset(filename, contentBase64) {
		const res = await fetch(assetFileUrl(filename), {
			method: "PUT",
			headers: {
				...authHeaders(),
				"content-type": "application/json"
			},
			body: JSON.stringify({
				message: `Upload image ${filename}`,
				content: contentBase64,
				branch: BRANCH
			})
		});
		if (!res.ok) throw new Error(`GitHub write asset failed: ${res.status}`);
	}
	async deleteFile(slug, sha) {
		const res = await fetch(fileUrl(slug), {
			method: "DELETE",
			headers: {
				...authHeaders(),
				"content-type": "application/json"
			},
			body: JSON.stringify({
				message: `Delete post ${slug}`,
				branch: BRANCH,
				sha
			})
		});
		if (!res.ok) throw new Error(`GitHub delete file failed: ${res.status}`);
	}
};
//#endregion
export { savePost as a, readPosts as i, deletePost as n, uploadImage as o, readDrafts as r, GitHubTransport as t };
