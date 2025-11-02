import { EditorContent, useEditor } from "@tiptap/react";
import startetKit from "@tiptap/starter-kit";
import { PlusIcon, SendHorizontalIcon } from "lucide-react";
import { useState } from "react";
import { v4 } from "uuid";
import Attachments from "./Attachments";

interface MessageInputProps {
  onSend: (content: string, attachments: File[]) => void;
}

export default function Editor({ onSend }: MessageInputProps) {
  const [attachments, setAttachments] = useState<{ id: string; file: File }[]>(
    [],
  );
  const handleRemoveAttachment = (id: string) => {
    console.log(attachments, id);

    setAttachments((prev) => prev.filter((attachment) => attachment.id !== id));
  };

  const editor = useEditor({
    extensions: [startetKit],
    editorProps: {
      handleDOMEvents: {
        keydown: (_, ev) => {
          if (ev.key === "Enter" && !ev.shiftKey) {
            ev.preventDefault();
            handleSend();
          }
        },
      },
      attributes: {
        class: `bg-base-200 h-full p-2 outline-none rounded-md`,
      },
    },
    content: "",
  });

  const handleAddAttachment = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.accept = "*/*";
    input.click();

    input.onchange = () => {
      if (!input.files) return;
      if (
        input.files.length > 5 ||
        attachments.length + input.files.length > 5
      ) {
        alert("Upload up to 5 files in a single message.");
        return;
      }
      const files = Array.from(input.files).map((file) => ({
        id: v4(),
        file,
      }));
      setAttachments((prev) => [...prev, ...files]);
    };
  };

  const handleSend = () => {
    onSend(
      JSON.stringify(editor.getJSON()),
      attachments.map((att) => att.file),
    );
    editor.commands.clearContent();
    setAttachments([]);
  };

  return (
    <article className="border-base-200 border-t p-2">
      <section className="mb-2">
        <Attachments data={attachments} onRemove={handleRemoveAttachment} />
      </section>
      <section className="flex gap-x-2">
        <button
          type="button"
          onClick={handleAddAttachment}
          className="d-btn d-btn-ghost d-btn-circle"
        >
          <span className="sr-only">Add attachment(s)</span>
          <PlusIcon size={20} />
        </button>
        <div className="grow space-y-2">
          <EditorContent editor={editor} />
        </div>
        <button
          type="button"
          onClick={handleSend}
          className="d-btn d-btn-circle d-btn-accent"
        >
          <span className="sr-only">Send message</span>
          <SendHorizontalIcon size={20} />
        </button>
      </section>
    </article>
  );
}
