import { SendHorizontalIcon } from "lucide-react";
import { useCallback, useRef } from "react";
import type ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import QuillEditor from "./QuillEditor";

interface MessageInputProps {
  onSend: (content: string) => void;
}

export default function MessageInput({ onSend }: MessageInputProps) {
  const quillRef = useRef<ReactQuill | null>(null);

  const handleSend = useCallback(() => {
    if (!quillRef.current) return;
    const editor = quillRef.current.getEditor();

    if (editor.getText().trim().length === 0 && editor.getLength() === 0)
      return;
    const contents = quillRef.current.getEditorContents();

    quillRef.current.getEditor().setContents([]);
    onSend(contents.toString());
  }, [onSend]);

  return (
    <div className="flex gap-x-3">
      <QuillEditor
        ref={quillRef}
        onHandleEnter={handleSend}
        className="h-full w-full"
      />
      <button
        type="button"
        onClick={handleSend}
        className="d-btn d-btn-circle d-btn-accent"
      >
        <span className="sr-only">Send message</span>
        <SendHorizontalIcon size={20} />
      </button>
    </div>
  );
}
