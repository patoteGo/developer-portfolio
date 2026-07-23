# WYSIWYG (Tiptap) authoring that serializes to markdown

The site is deliberately zero-JavaScript for anonymous visitors, but the Admin wants a rich-text editing experience from any browser. We decided on a **Tiptap + `tiptap-markdown` WYSIWYG running in a Preact island on `/admin/post/[slug]` only**, and — crucially — **the stored artifact is markdown, not HTML or Tiptap JSON**: the editor serializes to markdown on save. This gives rich authoring without polluting the public build or the storage format; git diffs stay readable and the public Astro markdown renderer is unchanged. The WYSIWYG carries client JS, but only inside `/admin`, so anonymous pages remain zero-JS.

## Considered options

- **Markdown textarea + live preview** — lighter, with a pixel-accurate preview; recommended during design but rejected by the author, who preferred a rich-text editor.
- **Plate (Slate) / Lexical / Editor.js** — rejected: weaker or more manual markdown serialization/round-trip, which fights the "storage stays markdown" rule.
- **Tiptap + `tiptap-markdown`** — chosen for the most mature markdown round-trip.

## Consequences

- WYSIWYG ↔ markdown round-trip is **lossy for anything markdown can't express** (text color, alignment, columns, exotic embeds). The editor is therefore constrained to a markdown-representable node set (headings, bold/italic/strike, lists, links, inline + block code, blockquote, images, tables, hr); nodes beyond that silently drop on re-open.
- **Raw HTML is sanitized off** (`rehype-sanitize`, GFM + Shiki). The editor's output can't introduce stored XSS, which matters because a leaked token could otherwise commit a malicious post.
- Any future embed (YouTube, CodePen) must be added as a dedicated, allowlisted Tiptap node — never raw HTML passthrough.
