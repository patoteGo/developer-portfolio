import { t as __exportAll } from "./chunk_CsiJmp90.mjs";
import { A as createComponent, T as renderHead, k as createAstro, x as renderTemplate } from "./render_Cxk6yF1U.mjs";
import "./compiler_DtxbkVYq.mjs";
/* empty css                 */
//#region src/pages/admin/login.astro
var login_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Login,
	file: () => $$file,
	prerender: () => false,
	url: () => $$url
});
createAstro("https://patriciogonzalez.dev");
var $$Login = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Login;
	const error = Astro.url.searchParams.get("error") === "1";
	return renderTemplate`<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><meta name="theme-color" content="#f2efe8"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><title>Log in — Patricio Gonzalez</title>${renderHead($$result)}</head><body><main class="shell"><section class="section"><div class="section-heading"><p>Admin</p><p>Log in to manage your Posts.</p></div>${error && renderTemplate`<p role="alert">Wrong password. Try again.</p>`}<form method="POST" action="/api/login"><p><label>Password<input type="password" name="password" required autocomplete="current-password"></label></p><p><button type="submit">Log in</button></p></form></section></main></body></html>`;
}, "/home/patote/hermes-repos/projects/developer-portfolio/src/pages/admin/login.astro", void 0);
var $$file = "/home/patote/hermes-repos/projects/developer-portfolio/src/pages/admin/login.astro";
var $$url = "/admin/login";
//#endregion
//#region \0virtual:astro:page:src/pages/admin/login@_@astro
var page = () => login_exports;
//#endregion
export { page };
