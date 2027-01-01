import { useEditor, EditorContent, BubbleMenu } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Youtube from "@tiptap/extension-youtube";
import { useCallback } from "react";

interface Props {
  content: string;
  onChange: (html: string) => void;
}

const btnStyle = (active?: boolean) => ({
  fontFamily: "var(--font-mono)",
  fontSize: "12px",
  padding: "4px 8px",
  border: "1px solid var(--color-border)",
  borderRadius: "4px",
  cursor: "pointer",
  backgroundColor: active ? "var(--color-terminal-green)" : "transparent",
  color: active ? "var(--color-bg)" : "var(--color-text-secondary)",
});

export default function RichEditor({ content, onChange }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({ inline: false, allowBase64: false }),
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: "Start writing your post..." }),
      Youtube.configure({ width: 640, height: 360 }),
    ],
    content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: "prose prose-invert max-w-none focus:outline-none min-h-[400px] px-4 py-3",
        style: "font-family: var(--font-sans); color: var(--color-text-primary); line-height: 1.8;",
      },
      handleDrop: (view, event, _slice, moved) => {
        if (!moved && event.dataTransfer?.files?.length) {
          const file = event.dataTransfer.files[0];
          if (file.type.startsWith("image/")) {
            uploadAndInsertImage(file);
            return true;
          }
        }
        return false;
      },
      handlePaste: (view, event) => {
        const items = event.clipboardData?.items;
        if (items) {
          for (const item of items) {
            if (item.type.startsWith("image/")) {
              const file = item.getAsFile();
              if (file) {
                uploadAndInsertImage(file);
                return true;
              }
            }
          }
        }
        return false;
      },
    },
  });

  const uploadAndInsertImage = useCallback(
    async (file: File) => {
      if (!editor) return;
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      if (res.ok) {
        const { url } = await res.json();
        editor.chain().focus().setImage({ src: url }).run();
      }
    },
    [editor],
  );

  const addImage = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = () => {
      const file = input.files?.[0];
      if (file) uploadAndInsertImage(file);
    };
    input.click();
  }, [uploadAndInsertImage]);

  const addYoutube = useCallback(() => {
    const url = prompt("YouTube URL:");
    if (url && editor) {
      editor.commands.setYoutubeVideo({ src: url });
    }
  }, [editor]);

  const addLink = useCallback(() => {
    const url = prompt("URL:");
    if (url && editor) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  }, [editor]);

  if (!editor) return null;

  return (
    <div>
      {/* Toolbar */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "4px",
          padding: "8px",
          borderBottom: "1px solid var(--color-border)",
          backgroundColor: "var(--color-bg-secondary)",
          borderRadius: "8px 8px 0 0",
        }}
      >
        <button onClick={() => editor.chain().focus().toggleBold().run()} style={btnStyle(editor.isActive("bold"))}>B</button>
        <button onClick={() => editor.chain().focus().toggleItalic().run()} style={btnStyle(editor.isActive("italic"))}><em>I</em></button>
        <button onClick={() => editor.chain().focus().toggleStrike().run()} style={btnStyle(editor.isActive("strike"))}><s>S</s></button>
        <button onClick={() => editor.chain().focus().toggleCode().run()} style={btnStyle(editor.isActive("code"))}>&lt;/&gt;</button>
        <span style={{ width: "1px", backgroundColor: "var(--color-border)", margin: "0 4px" }} />
        <button onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} style={btnStyle(editor.isActive("heading", { level: 2 }))}>H2</button>
        <button onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} style={btnStyle(editor.isActive("heading", { level: 3 }))}>H3</button>
        <span style={{ width: "1px", backgroundColor: "var(--color-border)", margin: "0 4px" }} />
        <button onClick={() => editor.chain().focus().toggleBulletList().run()} style={btnStyle(editor.isActive("bulletList"))}>• list</button>
        <button onClick={() => editor.chain().focus().toggleOrderedList().run()} style={btnStyle(editor.isActive("orderedList"))}>1. list</button>
        <button onClick={() => editor.chain().focus().toggleBlockquote().run()} style={btnStyle(editor.isActive("blockquote"))}>quote</button>
        <button onClick={() => editor.chain().focus().toggleCodeBlock().run()} style={btnStyle(editor.isActive("codeBlock"))}>code block</button>
        <span style={{ width: "1px", backgroundColor: "var(--color-border)", margin: "0 4px" }} />
        <button onClick={addImage} style={btnStyle()}>🖼 image</button>
        <button onClick={addYoutube} style={btnStyle()}>▶ video</button>
        <button onClick={addLink} style={btnStyle(editor.isActive("link"))}>🔗 link</button>
        <span style={{ width: "1px", backgroundColor: "var(--color-border)", margin: "0 4px" }} />
        <button onClick={() => editor.chain().focus().setHorizontalRule().run()} style={btnStyle()}>— hr</button>
        <button onClick={() => editor.chain().focus().undo().run()} style={btnStyle()}>↩ undo</button>
        <button onClick={() => editor.chain().focus().redo().run()} style={btnStyle()}>↪ redo</button>
      </div>

      {/* Editor area */}
      <div
        style={{
          border: "1px solid var(--color-border)",
          borderTop: "none",
          borderRadius: "0 0 8px 8px",
          backgroundColor: "var(--color-bg-secondary)",
          minHeight: "500px",
        }}
      >
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
