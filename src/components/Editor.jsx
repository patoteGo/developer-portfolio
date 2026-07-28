import { useEffect, useRef, useState } from "preact/hooks";
import { Editor as TiptapEditor, Extension, InputRule } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import {
  Table,
  TableRow,
  TableCell,
  TableHeader,
} from "@tiptap/extension-table";
import Image from "@tiptap/extension-image";
import { Markdown } from "tiptap-markdown";

// Admin-only Preact island. Constrained to markdown-representable nodes; on
// every edit it serializes to markdown into the hidden textarea named `target`,
// so the plain form POST to /api/save works with no client fetch.

// Shared by the 🖼 button, paste, and drag-and-drop: POSTs the file to
// /api/upload and returns the hosted URL (or null on failure).
async function uploadOne(file) {
  const data = new FormData();
  data.append("file", file);
  try {
    const res = await fetch("/api/upload", { method: "POST", body: data });
    const { url } = await res.json();
    return url || null;
  } catch {
    return null;
  }
}

// Convert `[text](url)` into a link as you type the closing paren — the one
// markdown shortcut Tiptap's Link extension ships no input rule for.
const MarkdownLink = Extension.create({
  name: "markdownLink",
  addInputRules() {
    const editor = this.editor;
    return [
      new InputRule({
        find: /(?<!!)\[([^\]]+)\]\(([^)\s]+)\)$/,
        handler: ({ state, range, match }) => {
          const text = match[1];
          const href = match[2];
          const link = editor.schema.marks.link;
          const tr = state.tr
            .delete(range.from, range.to)
            .insertText(text, range.from);
          if (link) {
            tr.addMark(
              range.from,
              range.from + text.length,
              link.create({ href }),
            );
            // Drop the link from the cursor's stored marks so text typed right
            // after the link isn't absorbed into it.
            tr.removeStoredMark(link);
          }
        },
      }),
    ];
  },
});

// 16×16 monochrome glyphs (currentColor), GitHub-octicon-ish line art.
const Icon = {
  ul: (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <circle cx="2.5" cy="4" r="1.3" />
      <circle cx="2.5" cy="8" r="1.3" />
      <circle cx="2.5" cy="12" r="1.3" />
      <rect x="6" y="3.4" width="8" height="1.2" rx="0.6" />
      <rect x="6" y="7.4" width="8" height="1.2" rx="0.6" />
      <rect x="6" y="11.4" width="8" height="1.2" rx="0.6" />
    </svg>
  ),
  task: (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <rect x="1" y="2.4" width="4.6" height="4.6" rx="1.1" strokeWidth="1.3" />
      <path
        d="M2.2 4.6l1.3 1.3 2-2.4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="7.6"
        y="3.7"
        width="7.4"
        height="1.2"
        rx="0.6"
        fill="currentColor"
        stroke="none"
      />
      <rect x="1" y="9" width="4.6" height="4.6" rx="1.1" strokeWidth="1.3" />
      <rect
        x="7.6"
        y="10.3"
        width="7.4"
        height="1.2"
        rx="0.6"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  ),
  quote: (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <rect x="2" y="2.5" width="1.5" height="11" rx="0.75" />
      <rect x="6" y="3.6" width="8" height="1.3" rx="0.65" />
      <rect x="6" y="7.2" width="8" height="1.3" rx="0.65" />
      <rect x="6" y="10.8" width="6" height="1.3" rx="0.65" />
    </svg>
  ),
  code: (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 4.5L2.5 8 6 11.5" />
      <path d="M10 4.5L13.5 8 10 11.5" />
    </svg>
  ),
  link: (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M9.5 6.5a3 3 0 0 0 0 4.2l1.3 1.3a3 3 0 0 0 4.2-4.2l-1.3-1.3" />
      <path d="M6.5 9.5a3 3 0 0 0 0-4.2L5.2 4a3 3 0 0 0-4.2 4.2l1.3 1.3" />
      <path d="M6 10l4-4" />
    </svg>
  ),
  image: (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="1.5" y="2.5" width="13" height="11" rx="1.5" />
      <circle cx="5.5" cy="6.2" r="1.2" fill="currentColor" stroke="none" />
      <path d="M2 11.5l3.2-3.2 2.6 2.6 2.4-2.4 3.3 3.3" />
    </svg>
  ),
};

export default function Editor({ body, target }) {
  const mountRef = useRef(null);
  const editorRef = useRef(null);
  const [, setTick] = useState(0);
  const forceRender = () => setTick((t) => t + 1);
  const [mode, setMode] = useState("write");
  const [src, setSrc] = useState("");

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // Upload any image files pasted or dropped in, then insert the <img>.
    // Returning true suppresses the default, so a pasted screenshot no longer
    // dumps its file path as plain text.
    const insertFiles = (dt, pos) => {
      const files = Array.from((dt && dt.files) || []).filter((f) =>
        f.type.startsWith("image/"),
      );
      if (!files.length) return false;
      (async () => {
        let at = pos ?? editor.state.selection.from; // ponytail: naive offset, fine for the common single-image paste
        for (const file of files) {
          const url = await uploadOne(file);
          if (!url) continue;
          editor
            .chain()
            .focus()
            .insertContentAt(at, { type: "image", attrs: { src: url } })
            .run();
          at += 1;
        }
      })();
      return true;
    };

    const editor = new TiptapEditor({
      element: mount,
      extensions: [
        StarterKit,
        Link.configure({ openOnClick: false }),
        TaskList,
        TaskItem,
        Table.configure({ resizable: false }),
        TableRow,
        TableCell,
        TableHeader,
        Image,
        Markdown,
        MarkdownLink,
      ],
      content: body,
      editorProps: {
        handlePaste: (_view, event) => insertFiles(event.clipboardData),
        handleDrop: (view, event) => {
          event.preventDefault();
          const p = view.posAtCoords({
            left: event.clientX,
            top: event.clientY,
          });
          return insertFiles(event.dataTransfer, p && p.pos);
        },
      },
    });
    editorRef.current = editor;

    const sync = () => {
      const ta = document.querySelector(`textarea[name="${target}"]`);
      if (ta)
        ta.value =
          (editor.storage.markdown && editor.storage.markdown.getMarkdown()) ||
          "";
    };
    sync();
    editor.on("update", sync);
    editor.on("transaction", forceRender);
    forceRender(); // re-render so closures see the now-mounted editor (active states + Source)

    return () => {
      editor.destroy();
      editorRef.current = null;
    };
  }, []);

  const run = (fn) => () => {
    const editor = editorRef.current;
    if (!editor) return;
    fn(editor);
    editor.commands.focus();
  };

  const link = () => {
    const editor = editorRef.current;
    if (!editor) return;
    const url = prompt("Link URL");
    if (url) editor.chain().focus().setLink({ href: url }).run();
  };

  const onImage = async (event) => {
    const editor = editorRef.current;
    const file = event.target.files && event.target.files[0];
    if (!editor || !file) return;
    const url = await uploadOne(file);
    if (url) editor.chain().focus().setImage({ src: url }).run();
    event.target.value = "";
  };

  const ed = editorRef.current;
  const a = (name, attrs) => (ed && ed.isActive(name, attrs) ? " active" : "");

  // Source mode shows the raw markdown; parsing it back into the editor on
  // return keeps both views in sync (Obsidian Live ↔ Source).
  const goSource = () => {
    if (ed)
      setSrc((ed.storage.markdown && ed.storage.markdown.getMarkdown()) || "");
    setMode("source");
  };
  const goWrite = () => {
    if (ed && mode === "source") ed.commands.setContent(src);
    setMode("write");
    setTimeout(() => ed && ed.commands.focus(), 0);
  };
  const onSourceInput = (event) => {
    const value = event.target.value;
    setSrc(value);
    const ta = document.querySelector(`textarea[name="${target}"]`);
    if (ta) ta.value = value;
  };

  return (
    <div class={"editor" + (mode === "source" ? " is-source" : "")}>
      <div class="tabs" role="tablist" aria-label="Editor mode">
        <button
          type="button"
          class={"tab" + (mode === "write" ? " active" : "")}
          onClick={goWrite}
          role="tab"
          aria-selected={mode === "write"}
        >
          Write
        </button>
        <button
          type="button"
          class={"tab" + (mode === "source" ? " active" : "")}
          onClick={goSource}
          role="tab"
          aria-selected={mode === "source"}
        >
          Source
        </button>
      </div>
      <div class="toolbar" role="toolbar" aria-label="Formatting">
        <button
          type="button"
          class={"tb-btn" + a("bold")}
          onClick={run((e) => e.chain().toggleBold().run())}
          title="Bold"
          aria-label="Bold"
        >
          <span class="glyph">B</span>
        </button>
        <button
          type="button"
          class={"tb-btn" + a("italic")}
          onClick={run((e) => e.chain().toggleItalic().run())}
          title="Italic"
          aria-label="Italic"
        >
          <span class="glyph italic">I</span>
        </button>
        <button
          type="button"
          class={"tb-btn" + a("strike")}
          onClick={run((e) => e.chain().toggleStrike().run())}
          title="Strikethrough"
          aria-label="Strikethrough"
        >
          <span class="glyph strike">S</span>
        </button>

        <span class="tb-sep" />
        <button
          type="button"
          class={"tb-btn" + a("heading", { level: 1 })}
          onClick={run((e) => e.chain().toggleHeading({ level: 1 }).run())}
          title="Heading 1"
          aria-label="Heading 1"
        >
          <span class="glyph">H1</span>
        </button>
        <button
          type="button"
          class={"tb-btn" + a("heading", { level: 2 })}
          onClick={run((e) => e.chain().toggleHeading({ level: 2 }).run())}
          title="Heading 2"
          aria-label="Heading 2"
        >
          <span class="glyph">H2</span>
        </button>
        <button
          type="button"
          class={"tb-btn" + a("heading", { level: 3 })}
          onClick={run((e) => e.chain().toggleHeading({ level: 3 }).run())}
          title="Heading 3"
          aria-label="Heading 3"
        >
          <span class="glyph">H3</span>
        </button>

        <span class="tb-sep" />
        <button
          type="button"
          class={"tb-btn" + a("bulletList")}
          onClick={run((e) => e.chain().toggleBulletList().run())}
          title="Bulleted list"
          aria-label="Bulleted list"
        >
          {Icon.ul}
        </button>
        <button
          type="button"
          class={"tb-btn" + a("orderedList")}
          onClick={run((e) => e.chain().toggleOrderedList().run())}
          title="Numbered list"
          aria-label="Numbered list"
        >
          <span class="glyph">1.</span>
        </button>
        <button
          type="button"
          class={"tb-btn" + a("taskList")}
          onClick={run((e) => e.chain().toggleTaskList().run())}
          title="Task list"
          aria-label="Task list"
        >
          {Icon.task}
        </button>

        <span class="tb-sep" />
        <button
          type="button"
          class={"tb-btn" + a("blockquote")}
          onClick={run((e) => e.chain().toggleBlockquote().run())}
          title="Quote"
          aria-label="Quote"
        >
          {Icon.quote}
        </button>
        <button
          type="button"
          class={"tb-btn" + a("code")}
          onClick={run((e) => e.chain().toggleCode().run())}
          title="Inline code"
          aria-label="Inline code"
        >
          {Icon.code}
        </button>

        <span class="tb-sep" />
        <button
          type="button"
          class={"tb-btn" + a("link")}
          onClick={link}
          title="Link"
          aria-label="Link"
        >
          {Icon.link}
        </button>
        <label
          class="tb-btn img-btn"
          title="Add image (or paste / drag one in)"
        >
          {Icon.image}
          <input type="file" accept="image/*" hidden onChange={onImage} />
        </label>
      </div>
      <div ref={mountRef} class="editor-content write" />
      {mode === "source" && (
        <textarea
          class="source"
          value={src}
          onInput={onSourceInput}
          spellcheck={false}
          aria-label="Markdown source"
        />
      )}
    </div>
  );
}
