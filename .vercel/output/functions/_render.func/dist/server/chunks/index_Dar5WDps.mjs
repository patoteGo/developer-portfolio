import { t as __exportAll } from "./chunk_CsiJmp90.mjs";
import { A as createComponent, T as renderHead, b as Fragment, x as renderTemplate, y as renderComponent } from "./render_Cxk6yF1U.mjs";
import "./compiler_DtxbkVYq.mjs";
/* empty css                 */
import { r as readPosts, t as GitHubTransport } from "./github_DOhtjFnH.mjs";
//#region src/pages/admin/index.astro
var admin_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	prerender: () => false,
	url: () => $$url
});
var $$Index = createComponent(async ($$result, $$props, $$slots) => {
	let posts = [];
	let loadError = "";
	try {
		posts = await readPosts(new GitHubTransport());
	} catch (err) {
		loadError = err instanceof Error ? err.message : String(err);
	}
	const drafts = posts.filter((post) => post.status === "draft");
	const published = posts.filter((post) => post.status === "published");
	return renderTemplate`<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><meta name="theme-color" content="#f2efe8"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><title>Admin — Patricio Gonzalez</title>${renderHead($$result)}</head><body><main class="shell"><header class="site-header"><span class="wordmark">PG<span>.</span> admin</span><form method="POST" action="/api/logout"><button type="submit" class="nav-contact">Log out</button></form></header><section class="section"><div class="section-heading"><p>Dashboard</p><p>Manage your Posts.</p></div>${loadError ? renderTemplate`<p role="alert">Could not load posts: ${loadError}</p>` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate`<h2>Drafts (${drafts.length})</h2>${drafts.length === 0 ? renderTemplate`<p>No drafts.</p>` : renderTemplate`<ul class="post-list">${drafts.map((post) => renderTemplate`<li class="post"><p class="post-meta">${post.date.slice(0, 10)} · ${post.category}</p><h3>${post.title}</h3><p>${post.summary}</p></li>`)}</ul>`}<h2>Published (${published.length})</h2>${published.length === 0 ? renderTemplate`<p>No published posts.</p>` : renderTemplate`<ul class="post-list">${published.map((post) => renderTemplate`<li class="post"><p class="post-meta">${post.date.slice(0, 10)} · ${post.category}</p><h3>${post.title}</h3><p>${post.summary}</p></li>`)}</ul>`}` })}`}</section></main></body></html>`;
}, "/home/patote/hermes-repos/projects/developer-portfolio/src/pages/admin/index.astro", void 0);
var $$file = "/home/patote/hermes-repos/projects/developer-portfolio/src/pages/admin/index.astro";
var $$url = "/admin";
//#endregion
//#region \0virtual:astro:page:src/pages/admin/index@_@astro
var page = () => admin_exports;
//#endregion
export { page };
