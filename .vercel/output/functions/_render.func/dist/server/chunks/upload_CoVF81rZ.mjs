import { t as __exportAll } from "./chunk_CsiJmp90.mjs";
import { o as uploadImage, t as GitHubTransport } from "./github_BsBiDU-F.mjs";
//#region src/pages/api/upload.ts
var upload_exports = /* @__PURE__ */ __exportAll({
	POST: () => POST,
	prerender: () => false
});
var POST = async ({ request }) => {
	const file = (await request.formData()).get("file");
	if (!(file instanceof File) || file.size === 0) return new Response(JSON.stringify({ error: "no file" }), {
		status: 400,
		headers: { "content-type": "application/json" }
	});
	const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
	const { url } = await uploadImage(file.name || "image", base64, new GitHubTransport());
	return new Response(JSON.stringify({ url }), { headers: { "content-type": "application/json" } });
};
//#endregion
//#region \0virtual:astro:page:src/pages/api/upload@_@ts
var page = () => upload_exports;
//#endregion
export { page };
