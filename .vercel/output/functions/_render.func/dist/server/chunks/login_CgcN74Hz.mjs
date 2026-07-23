import { t as __exportAll } from "./chunk_CsiJmp90.mjs";
import { a as verifyPassword, i as sessionCookie, r as createSession } from "./auth_BcI4ROUT.mjs";
//#region src/pages/api/login.ts
var login_exports = /* @__PURE__ */ __exportAll({
	POST: () => POST,
	prerender: () => false
});
var POST = async ({ request }) => {
	const form = await request.formData();
	if (!verifyPassword(String(form.get("password") ?? ""))) return new Response(null, {
		status: 303,
		headers: { location: "/admin/login?error=1" }
	});
	return new Response(null, {
		status: 303,
		headers: {
			location: "/admin",
			"set-cookie": sessionCookie(createSession())
		}
	});
};
//#endregion
//#region \0virtual:astro:page:src/pages/api/login@_@ts
var page = () => login_exports;
//#endregion
export { page };
