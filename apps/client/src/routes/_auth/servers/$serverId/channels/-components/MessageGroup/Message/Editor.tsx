import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { CheckIcon, TriangleAlertIcon, XIcon } from "lucide-react";
import { trpc } from "@/lib/singletons";

interface MessageEditorProps {
  meta: {
    messageId: string;
  };
  defaultValue: string;
  onCancel: () => void;
  afterUpdate?: (messageId: string) => void;
}

export default function MessageEditor({
  meta,
  defaultValue,
  onCancel,
  afterUpdate,
}: MessageEditorProps) {
  const router = useRouter();
  const { error, isPending, mutate } = useMutation(
    trpc.messages.update.mutationOptions({
      onSuccess: () => {
        afterUpdate?.(meta.messageId);
        router.invalidate();
      },
    }),
  );

  const editor = useEditor({
    extensions: [StarterKit],
    editable: !isPending,
    content: JSON.parse(defaultValue),
  });

  const { isEmpty, isDefaultValue } = useEditorState({
    editor,
    selector: ({ editor }) => {
      return {
        currentContent: editor.getJSON(),
        isEmpty: editor.isEmpty,
        isDefaultValue: JSON.stringify(editor.getJSON()) === defaultValue,
      };
    },
  });

  const handleSubmit = () => {
    if (!editor) return;
    const content = JSON.stringify(editor.getJSON());
    mutate({ content, id: meta.messageId });
  };

  return (
    <div className="space-y-2 pb-2">
      <EditorContent editor={editor} />
      <span className="space-x-1">
        <button
          type="button"
          disabled={isPending || isEmpty || isDefaultValue}
          onClick={handleSubmit}
          className="d-btn d-btn-square d-btn-success d-btn-xs"
        >
          <CheckIcon size={18} />
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={onCancel}
          className="d-btn d-btn-square d-btn-error d-btn-xs"
        >
          <XIcon size={18} />
        </button>
      </span>
      {error && (
        <div className="d-alert d-alert-error mt-2">
          <TriangleAlertIcon />
          <span>{error?.message}</span>
        </div>
      )}
    </div>
  );
}
