import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { trpcQuery } from "../../../../../../../../../lib/trpc";
import type { MessageGroup } from "../../../../../../../../types";
import { shortTime } from "../lib";
import MessageGroupPopup from "../Popup";
import MessageEditor from "./Editor";

interface MessageProps {
  variant: "first" | "rest";
  isAuthor: boolean;
  data: MessageGroup["messages"][number];
  actions?: {
    afterEdit?: (messageId: string) => void;
    afterRemove?: (messageId: string) => void;
  };
}

export default function Message({
  data,
  variant,
  isAuthor,
  actions,
}: MessageProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"read" | "edit">("read");
  const isEdited = data.createdAt !== data.updatedAt;

  const deleteMessageMutation = useMutation(
    trpcQuery.messages.delete.mutationOptions({
      onSuccess: async () => {
        actions?.afterRemove?.(data.id);
        router.invalidate();
      },
    }),
  );

  if (variant === "first") {
    return (
      <div>
        {mode === "read" && (
          <div
            className={`${deleteMessageMutation.isPending || data.type === "pending" ? "opacity-50" : ""}`}
          >
            <div dangerouslySetInnerHTML={{ __html: data.content }} />
            {isEdited && <span className="text-xs opacity-50">(edited)</span>}
          </div>
        )}
        {mode === "edit" && (
          <MessageEditor
            meta={{ messageId: data.id }}
            defaultValue={data.content}
            onCancel={() => setMode("read")}
            afterUpdate={() => {
              actions?.afterEdit?.(data.id);
              setMode("read");
            }}
          />
        )}
        {data.type === "sent" && (
          <MessageGroupPopup
            disabled={deleteMessageMutation.isPending}
            isAuthor={isAuthor}
            onEdit={() => {
              setMode("edit");
            }}
            onDelete={() => deleteMessageMutation.mutate(data.id)}
            onMore={() => {}}
          />
        )}
      </div>
    );
  }

  return (
    <div
      tabIndex={-1}
      className="hover:bg-base-200 focus:bg-base-200 group relative col-span-2 grid w-full grid-cols-subgrid items-center px-4 py-0.5"
    >
      <span className="invisible line-clamp-1 h-fit text-[10px] font-semibold opacity-50 group-hover:visible group-focus:visible">
        {shortTime.format(new Date(data.createdAt))}
      </span>
      {mode === "read" && (
        <div
          key={data.id}
          className={`${deleteMessageMutation.isPending || data.type === "pending" ? "opacity-50" : ""}`}
        >
          <div dangerouslySetInnerHTML={{ __html: data.content }} />
          {isEdited && <span className="text-xs opacity-50">(edited)</span>}
        </div>
      )}
      {mode === "edit" && (
        <MessageEditor
          meta={{ messageId: data.id }}
          defaultValue={data.content}
          onCancel={() => setMode("read")}
          afterUpdate={() => {
            actions?.afterEdit?.(data.id);
            setMode("read");
          }}
        />
      )}
      {data.type === "sent" && (
        <MessageGroupPopup
          disabled={deleteMessageMutation.isPending}
          isAuthor={isAuthor}
          onEdit={() => {
            setMode("edit");
          }}
          onDelete={() => deleteMessageMutation.mutate(data.id)}
          onMore={() => {}}
        />
      )}
    </div>
  );
}
