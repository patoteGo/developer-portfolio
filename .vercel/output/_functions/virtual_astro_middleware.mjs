import { U as defineMiddleware, j as sequence } from "./chunks/render_D7-78D3B.mjs";
import { n as authorize } from "./chunks/auth_BcI4ROUT.mjs";
//#endregion
//#region \0virtual:astro:middleware
var onRequest = sequence(defineMiddleware((context, next) => {
	const { pathname } = context.url;
	if (!((pathname.startsWith("/admin") || pathname.startsWith("/api")) && pathname !== "/admin/login" && pathname !== "/api/login")) return next();
	const decision = authorize(pathname, context.cookies.get("session")?.value);
	if (decision === "allow") return next();
	if (decision === "unauthorized") return new Response(JSON.stringify({ error: "unauthorized" }), {
		status: 401,
		headers: { "content-type": "application/json" }
	});
	return context.redirect("/admin/login");
}));
//#endregion
export { onRequest };
