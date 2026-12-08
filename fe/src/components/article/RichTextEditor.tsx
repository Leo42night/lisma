import { useEffect } from "react";
import { useEditor, useEditorState, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";

interface Props {
  value: string; // HTML
  onChange: (html: string) => void;
  placeholder?: string;
}

// Editor teks kaya untuk blok "paragraf": mendukung bold, italic,
// tautan (link), serta daftar berurutan (ol) dan tak berurutan (ul).
// Hasilnya disimpan sebagai HTML string di ContentBlock.teks.
export function RichTextEditor({ value, onChange, placeholder }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false, // subheading sudah jadi blok terpisah, bukan bagian dari paragraf
        link: false, // pakai Link terpisah di bawah
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
      }),
      Placeholder.configure({
        placeholder: placeholder ?? "Tulis paragraf...",
      }),
    ],
    content: value,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: "focus:outline-none min-h-[6rem] p-2 text-sm",
      },
      handleClick: (_view, _pos, event) => {
        // hanya buka link kalau Ctrl (Windows/Linux) atau Cmd (Mac) ditekan
        if (!(event.ctrlKey || event.metaKey)) return false;

        const anchor = (event.target as HTMLElement).closest("a");
        const href = anchor?.getAttribute("href");
        if (!href) return false;

        window.open(href, "_blank", "noopener,noreferrer");
        return true;
      },
    },
  });

  // Sinkronkan editor kalau value berubah dari luar
  // (mis. saat data artikel selesai dimuat untuk mode edit).
  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) {
      // If you do NOT want to emit an update event
      editor.commands.setContent(value, { emitUpdate: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, editor]);

  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor?.isActive("bold") ?? false,
      italic: editor?.isActive("italic") ?? false,
      bulletList: editor?.isActive("bulletList") ?? false,
      orderedList: editor?.isActive("orderedList") ?? false,
      link: editor?.isActive("link") ?? false,
    }),
  });

  if (!editor) return null;

  const setLink = () => {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("URL tautan", previous ?? "https://");
    if (url === null) return; // batal
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  const buttonClass = (isActive: boolean) =>
    `px-2 py-1 text-xs font-bold rounded border-2 border-foreground transition-colors ${isActive
      ? "bg-foreground text-background"
      : "bg-background text-foreground hover:bg-muted"
    }`;

  return (
    <div className="rich-editor overflow-hidden rounded-lg border-2 border-foreground bg-background text-foreground">
      <div className="flex flex-wrap gap-1 border-b-2 border-foreground bg-muted p-2">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={buttonClass(active.bold)}
          title="Bold (Ctrl+B)"
        >
          B
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={buttonClass(active.italic)}
          title="Italic (Ctrl+I)"
        >
          I
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={buttonClass(active.bulletList)}
        >
          • List
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={buttonClass(active.orderedList)}
        >
          1. List
        </button>
        <button
          type="button"
          onClick={setLink}
          className={buttonClass(active.link)}
        >
          Link
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().unsetLink().run()}
          disabled={!active.link}
          className={`${buttonClass(false)} disabled:opacity-30`}
        >
          Hapus Link
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
