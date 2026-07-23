import { t as __exportAll } from "./chunk_CsiJmp90.mjs";
import { a as savePost, n as deletePost, t as GitHubTransport } from "./github_B8JymuKO.mjs";
//#region src/pages/api/save.ts
var save_exports = /* @__PURE__ */ __exportAll({
	POST: () => POST,
	prerender: () => false
});
var str = (form, key, fallback = "") => {
	const value = form.get(key);
	return value == null ? fallback : String(value);
};
var POST = async ({ request }) => {
	const form = await request.formData();
	const transport = new GitHubTransport();
	const redirectTo = (path) => Response.redirect(new URL(path, request.url), 303);
	if (str(form, "action") === "delete") {
		await deletePost(str(form, "slug"), transport);
		return redirectTo("/admin");
	}
	const { slug } = await savePost({
		slug: str(form, "slug"),
		title: str(form, "title"),
		status: form.get("status") === "published" ? "published" : "draft",
		date: str(form, "date", (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)),
		summary: str(form, "summary"),
		category: str(form, "category", "Uncategorized"),
		tags: str(form, "tags").split(",").map((tag) => tag.trim()).filter(Boolean),
		body: str(form, "body")
	}, transport, form.get("existingSlug") ? str(form, "existingSlug") : void 0);
	return redirectTo(`/admin/post/${slug}`);
};
//#endregion
//#region \0virtual:astro:page:src/pages/api/save@_@ts
var page = () => save_exports;
//#endregion
export { page };
