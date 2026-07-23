import { t as __exportAll } from "./chunk_CsiJmp90.mjs";
import { r as readDrafts, t as GitHubTransport } from "./github_BsBiDU-F.mjs";
//#region src/pages/api/drafts.ts
var drafts_exports = /* @__PURE__ */ __exportAll({
	GET: () => GET,
	prerender: () => false
});
var GET = async () => {
	const drafts = await readDrafts(new GitHubTransport());
	return new Response(JSON.stringify(drafts), { headers: { "content-type": "application/json" } });
};
//#endregion
//#region \0virtual:astro:page:src/pages/api/drafts@_@ts
var page = () => drafts_exports;
//#endregion
export { page };
