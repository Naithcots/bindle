import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { CheckIcon, TriangleAlertIcon, XIcon } from "lucide-react";
import { useRef } from "react";
import type ReactQuill from "react-quill-new";
import { trpcQuery } from "../../../../../../../../../lib/trpc";
import QuillEditor from "../../QuillEditor";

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
  const quillRef = useRef<ReactQuill | null>(null);
  const router = useRouter();
  const { error, isPending, mutate } = useMutation(
    trpcQuery.messages.update.mutationOptions({
      onSuccess: () => {
        afterUpdate?.(meta.messageId);
        router.invalidate();
      },
    }),
  );

  const handleSubmit = () => {
    if (!quillRef.current) return;
    const content = quillRef.current.getEditorContents().toString();
    mutate({ content, id: meta.messageId });
  };

  return (
    <div className="space-y-2 pb-2">
      <QuillEditor ref={quillRef} defaultValue={defaultValue} />
      {/* <textarea
        disabled={isPending}
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyUp={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            mutate({
              content: value,
              id: meta.messageId,
            });
          } else if (e.key === "Escape") {
            e.preventDefault();
            onCancel();
          }
        }}
        className="d-textarea block w-full resize-y"
      /> */}
      <span className="space-x-1">
        <button
          type="button"
          // disabled={
          //   isPending ||
          //   value.trim().length === 0 ||
          //   value.trim() === defaultValue.trim()
          // }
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
