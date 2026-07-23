import { t as __exportAll } from "./chunk_CsiJmp90.mjs";
import { C as renderHead, O as createComponent, y as renderTemplate } from "./render_D7-78D3B.mjs";
import "./compiler_BHvdVuN_.mjs";
/* empty css                 */
//#region src/pages/admin/index.astro
var admin_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	prerender: () => false,
	url: () => $$url
});
var $$Index = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><meta name="theme-color" content="#f2efe8"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><title>Admin — Patricio Gonzalez</title>${renderHead($$result)}</head><body><main class="shell"><header class="site-header"><span class="wordmark">PG<span>.</span> admin</span><form method="POST" action="/api/logout"><button type="submit" class="nav-contact">Log out</button></form></header><section class="section"><div class="section-heading"><p>Dashboard</p><p>Manage your Posts.</p></div><p>No posts yet.</p></section></main></body></html>`;
}, "/home/patote/hermes-repos/projects/developer-portfolio/src/pages/admin/index.astro", void 0);
var $$file = "/home/patote/hermes-repos/projects/developer-portfolio/src/pages/admin/index.astro";
var $$url = "/admin";
//#endregion
//#region \0virtual:astro:page:src/pages/admin/index@_@astro
var page = () => admin_exports;
//#endregion
export { page };
