import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { CheckIcon, TriangleAlertIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { trpcQuery } from "../../../../../../../../../lib/trpc";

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
  const [value, setValue] = useState(defaultValue);
  const { error, isPending, mutate } = useMutation(
    trpcQuery.messages.update.mutationOptions({
      onSuccess: () => {
        afterUpdate?.(meta.messageId);
        router.invalidate();
      },
    }),
  );

  return (
    <div className="space-y-2 pb-2">
      <textarea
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
      />
      <span className="space-x-1">
        <button
          disabled={
            isPending ||
            value.trim().length === 0 ||
            value.trim() === defaultValue.trim()
          }
          onClick={() =>
            mutate({
              content: value,
              id: meta.messageId,
            })
          }
          className="d-btn d-btn-square d-btn-success d-btn-xs"
        >
          <CheckIcon size={18} />
        </button>
        <button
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
