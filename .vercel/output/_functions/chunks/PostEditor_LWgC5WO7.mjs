import { A as createComponent, E as addAttribute, k as createAstro, w as maybeRenderHead, x as renderTemplate, y as renderComponent } from "./render_Cxk6yF1U.mjs";
import "./compiler_DtxbkVYq.mjs";
//#region src/components/PostEditor.astro
createAstro("https://patriciogonzalez.dev");
var $$PostEditor = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$PostEditor;
	const { slug = "", title = "", status = "draft", date, summary = "", category = "", tags = "", body = "", existingSlug = "" } = Astro.props;
	const today = date ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	return renderTemplate`${maybeRenderHead($$result)}<form method="POST" action="/api/save" data-astro-cid-wpvtxob2>${existingSlug && renderTemplate`<input type="hidden" name="existingSlug"${addAttribute(existingSlug, "value")} data-astro-cid-wpvtxob2>`}${slug && renderTemplate`<input type="hidden" name="slug"${addAttribute(slug, "value")} data-astro-cid-wpvtxob2>`}<p data-astro-cid-wpvtxob2><label data-astro-cid-wpvtxob2>Title <input type="text" name="title"${addAttribute(title, "value")} required data-astro-cid-wpvtxob2></label></p><p data-astro-cid-wpvtxob2><label data-astro-cid-wpvtxob2>Date <input type="date" name="date"${addAttribute(today, "value")} data-astro-cid-wpvtxob2></label><label data-astro-cid-wpvtxob2>Status<select name="status" data-astro-cid-wpvtxob2><option value="draft"${addAttribute(status === "draft", "selected")} data-astro-cid-wpvtxob2>Draft</option><option value="published"${addAttribute(status === "published", "selected")} data-astro-cid-wpvtxob2>Published</option></select></label></p><p data-astro-cid-wpvtxob2><label data-astro-cid-wpvtxob2>Category <input type="text" name="category"${addAttribute(category, "value")} required data-astro-cid-wpvtxob2></label></p><p data-astro-cid-wpvtxob2><label data-astro-cid-wpvtxob2>Tags (comma-separated) <input type="text" name="tags"${addAttribute(tags, "value")} data-astro-cid-wpvtxob2></label></p><p data-astro-cid-wpvtxob2><label data-astro-cid-wpvtxob2>Summary <input type="text" name="summary"${addAttribute(summary, "value")} data-astro-cid-wpvtxob2></label></p><p data-astro-cid-wpvtxob2><label data-astro-cid-wpvtxob2>Body</label>${renderComponent($$result, "Editor", null, {
		"client:only": "preact",
		"body": body,
		"target": "body",
		"data-astro-cid-wpvtxob2": true,
		"client:component-hydration": "only",
		"client:component-path": "/home/patote/hermes-repos/projects/developer-portfolio/src/components/Editor.jsx",
		"client:component-export": "default"
	})}<textarea name="body" hidden data-astro-cid-wpvtxob2>${body}</textarea></p><p data-astro-cid-wpvtxob2><button type="submit" data-astro-cid-wpvtxob2>Save</button>${existingSlug && renderTemplate`<button type="submit" name="action" value="delete" formnovalidate data-astro-cid-wpvtxob2>Delete</button>`}</p></form>`;
}, "/home/patote/hermes-repos/projects/developer-portfolio/src/components/PostEditor.astro", void 0);
//#endregion
export { $$PostEditor as t };
