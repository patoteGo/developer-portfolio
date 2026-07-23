import { A as createComponent, E as addAttribute, k as createAstro, w as maybeRenderHead, x as renderTemplate } from "./render_Cxk6yF1U.mjs";
import "./compiler_DtxbkVYq.mjs";
//#region src/components/PostEditor.astro
createAstro("https://patriciogonzalez.dev");
var $$PostEditor = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$PostEditor;
	const { slug = "", title = "", status = "draft", date, summary = "", category = "", tags = "", body = "", existingSlug = "" } = Astro.props;
	const today = date ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	return renderTemplate`${maybeRenderHead($$result)}<form method="POST" action="/api/save">${existingSlug && renderTemplate`<input type="hidden" name="existingSlug"${addAttribute(existingSlug, "value")}>`}${slug && renderTemplate`<input type="hidden" name="slug"${addAttribute(slug, "value")}>`}<p><label>Title <input type="text" name="title"${addAttribute(title, "value")} required></label></p><p><label>Date <input type="date" name="date"${addAttribute(today, "value")}></label><label>Status<select name="status"><option value="draft"${addAttribute(status === "draft", "selected")}>Draft</option><option value="published"${addAttribute(status === "published", "selected")}>Published</option></select></label></p><p><label>Category <input type="text" name="category"${addAttribute(category, "value")} required></label></p><p><label>Tags (comma-separated) <input type="text" name="tags"${addAttribute(tags, "value")}></label></p><p><label>Summary <input type="text" name="summary"${addAttribute(summary, "value")}></label></p><p><label>Body (markdown)<textarea name="body" rows="24" cols="80">${body}</textarea></label></p><p><button type="submit">Save</button>${existingSlug && renderTemplate`<button type="submit" name="action" value="delete" formnovalidate>Delete</button>`}</p></form>`;
}, "/home/patote/hermes-repos/projects/developer-portfolio/src/components/PostEditor.astro", void 0);
//#endregion
export { $$PostEditor as t };
