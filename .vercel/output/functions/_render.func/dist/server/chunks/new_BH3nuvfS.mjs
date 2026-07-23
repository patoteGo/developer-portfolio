import { t as __exportAll } from "./chunk_CsiJmp90.mjs";
import { A as createComponent, T as renderHead, x as renderTemplate, y as renderComponent } from "./render_Cxk6yF1U.mjs";
import "./compiler_DtxbkVYq.mjs";
/* empty css                 */
import { t as $$PostEditor } from "./PostEditor_LWgC5WO7.mjs";
//#region src/pages/admin/post/new.astro
var new_exports = /* @__PURE__ */ __exportAll({
	default: () => $$New,
	file: () => $$file,
	prerender: () => false,
	url: () => $$url
});
var $$New = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><title>New post — Admin — Patricio Gonzalez</title>${renderHead($$result)}</head><body><main class="shell"><header class="site-header"><a class="text-link" href="/admin">← Dashboard</a></header><section class="section"><div class="section-heading"><p>New post</p><p>Write in markdown.</p></div>${renderComponent($$result, "PostEditor", $$PostEditor, {})}</section></main></body></html>`;
}, "/home/patote/hermes-repos/projects/developer-portfolio/src/pages/admin/post/new.astro", void 0);
var $$file = "/home/patote/hermes-repos/projects/developer-portfolio/src/pages/admin/post/new.astro";
var $$url = "/admin/post/new";
//#endregion
//#region \0virtual:astro:page:src/pages/admin/post/new@_@astro
var page = () => new_exports;
//#endregion
export { page };
