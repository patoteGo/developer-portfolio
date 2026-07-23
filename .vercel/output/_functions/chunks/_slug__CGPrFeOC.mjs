import { t as __exportAll } from "./chunk_CsiJmp90.mjs";
import { A as createComponent, T as renderHead, k as createAstro, x as renderTemplate, y as renderComponent } from "./render_Cxk6yF1U.mjs";
import "./compiler_DtxbkVYq.mjs";
/* empty css                 */
import { t as GitHubTransport } from "./github_B8JymuKO.mjs";
import { t as $$PostEditor } from "./PostEditor_LWgC5WO7.mjs";
import matter from "gray-matter";
//#region src/pages/admin/post/[slug].astro
var _slug__exports = /* @__PURE__ */ __exportAll({
	default: () => $$Slug,
	file: () => $$file,
	prerender: () => false,
	url: () => $$url
});
createAstro("https://patriciogonzalez.dev");
var $$Slug = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Slug;
	const slug = Astro.params.slug;
	let title = "";
	let status = "draft";
	let date = "";
	let summary = "";
	let category = "";
	let tags = "";
	let body = "";
	let loadError = "";
	try {
		const { data, content } = matter(await new GitHubTransport().readFile(slug));
		title = String(data.title ?? "");
		status = data.status === "published" ? "published" : "draft";
		date = (data.date instanceof Date ? data.date : new Date(String(data.date ?? Date.now()))).toISOString().slice(0, 10);
		summary = String(data.summary ?? "");
		category = String(data.category ?? "");
		tags = Array.isArray(data.tags) ? data.tags.join(", ") : "";
		body = content.trim();
	} catch (err) {
		loadError = err instanceof Error ? err.message : String(err);
	}
	return renderTemplate`<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><title>Edit ${slug} — Admin — Patricio Gonzalez</title>${renderHead($$result)}</head><body><main class="shell"><header class="site-header"><a class="text-link" href="/admin">← Dashboard</a></header><section class="section"><div class="section-heading"><p>Edit post</p><p>${slug}</p></div>${loadError ? renderTemplate`<p role="alert">Could not load post: ${loadError}</p>` : renderTemplate`${renderComponent($$result, "PostEditor", $$PostEditor, {
		"existingSlug": slug,
		"slug": slug,
		"title": title,
		"status": status,
		"date": date,
		"summary": summary,
		"category": category,
		"tags": tags,
		"body": body
	})}`}</section></main></body></html>`;
}, "/home/patote/hermes-repos/projects/developer-portfolio/src/pages/admin/post/[slug].astro", void 0);
var $$file = "/home/patote/hermes-repos/projects/developer-portfolio/src/pages/admin/post/[slug].astro";
var $$url = "/admin/post/[slug]";
//#endregion
//#region \0virtual:astro:page:src/pages/admin/post/[slug]@_@astro
var page = () => _slug__exports;
//#endregion
export { page };
