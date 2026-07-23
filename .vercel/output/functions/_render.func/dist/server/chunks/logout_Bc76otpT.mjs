import { t as __exportAll } from "./chunk_CsiJmp90.mjs";
import { t as CLEAR_SESSION_COOKIE } from "./auth_BcI4ROUT.mjs";
//#region src/pages/api/logout.ts
var logout_exports = /* @__PURE__ */ __exportAll({
	POST: () => POST,
	prerender: () => false
});
var POST = async () => {
	return new Response(null, {
		status: 303,
		headers: {
			location: "/admin/login",
			"set-cookie": CLEAR_SESSION_COOKIE
		}
	});
};
//#endregion
//#region \0virtual:astro:page:src/pages/api/logout@_@ts
var page = () => logout_exports;
//#endregion
export { page };
