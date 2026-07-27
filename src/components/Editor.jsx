import { useEffect, useRef } from "preact/hooks";
import { Editor as TiptapEditor } from "@tiptap/core";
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
export default function Editor({ body, target }) {
	const mountRef = useRef(null);
	const editorRef = useRef(null);

	useEffect(() => {
		const mount = mountRef.current;
		if (!mount) return;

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
			],
			content: body,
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
		const data = new FormData();
		data.append("file", file);
		try {
			const res = await fetch("/api/upload", { method: "POST", body: data });
			const { url } = await res.json();
			if (url) editor.chain().focus().setImage({ src: url }).run();
		} catch {
			/* ignore upload errors */
		}
		event.target.value = "";
	};

	return (
		<div class="editor">
			<div class="toolbar" role="toolbar">
				<button
					type="button"
					onClick={run((e) => e.chain().toggleBold().run())}
					title="Bold"
				>
					<b>B</b>
				</button>
				<button
					type="button"
					onClick={run((e) => e.chain().toggleItalic().run())}
					title="Italic"
				>
					<i>I</i>
				</button>
				<button
					type="button"
					onClick={run((e) => e.chain().toggleStrike().run())}
					title="Strikethrough"
				>
					<s>S</s>
				</button>
				<button
					type="button"
					onClick={run((e) => e.chain().toggleHeading({ level: 1 }).run())}
					title="Heading 1"
				>
					H1
				</button>
				<button
					type="button"
					onClick={run((e) => e.chain().toggleHeading({ level: 2 }).run())}
					title="Heading 2"
				>
					H2
				</button>
				<button
					type="button"
					onClick={run((e) => e.chain().toggleHeading({ level: 3 }).run())}
					title="Heading 3"
				>
					H3
				</button>
				<button
					type="button"
					onClick={run((e) => e.chain().toggleBulletList().run())}
					title="Bulleted list"
				>
					•
				</button>
				<button
					type="button"
					onClick={run((e) => e.chain().toggleOrderedList().run())}
					title="Numbered list"
				>
					1.
				</button>
				<button
					type="button"
					onClick={run((e) => e.chain().toggleTaskList().run())}
					title="Task list"
				>
					☐
				</button>
				<button
					type="button"
					onClick={run((e) => e.chain().toggleBlockquote().run())}
					title="Quote"
				>
					❝
				</button>
				<button
					type="button"
					onClick={run((e) => e.chain().toggleCode().run())}
					title="Inline code"
				>
					{"</>"}
				</button>
				<button type="button" onClick={link} title="Link">
					🔗
				</button>
				<label class="img-btn" title="Insert image">
					🖼
					<input type="file" accept="image/*" hidden onChange={onImage} />
				</label>
			</div>
			<div ref={mountRef} class="editor-content" />
		</div>
	);
}
