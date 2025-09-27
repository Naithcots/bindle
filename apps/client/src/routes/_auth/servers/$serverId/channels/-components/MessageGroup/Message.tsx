import { CheckIcon, XIcon } from "lucide-react";
import { useState } from "react";
import type { MessageGroup } from "../../$channelId.chat.index";
import { shortTime } from "./lib";
import MessageGroupPopup from "./Popup";

interface MessageProps {
  variant: "first" | "rest";
  data: MessageGroup["messages"][number];
}

export default function Message({ data, variant }: MessageProps) {
  const [mode, setMode] = useState<"read" | "edit">("read");

  if (variant === "first") {
    return (
      <div>
        {mode === "read" && <p>{data.content}</p>}
        {mode === "edit" && (
          <div className="space-y-2 pb-2">
            <textarea
              defaultValue={data.content}
              className="d-textarea block h-[1ch] w-full resize-none"
            />
            <span className="space-x-1">
              <button className="d-btn d-btn-square d-btn-success d-btn-xs">
                <CheckIcon size={18} />
              </button>
              <button
                onClick={() => setMode("read")}
                className="d-btn d-btn-square d-btn-error d-btn-xs"
              >
                <XIcon size={18} />
              </button>
            </span>
          </div>
        )}
        <MessageGroupPopup
          onEdit={() => {
            setMode("edit");
          }}
          onDelete={() => {}}
          onMore={() => {}}
        />
      </div>
    );
  }

  return (
    <div
      tabIndex={-1}
      //   onClick={(ev) => ev.currentTarget.focus()}
      className="hover:bg-base-200 focus:bg-base-200 group relative col-span-2 grid w-full grid-cols-subgrid items-center px-4 py-0.5"
    >
      <span className="invisible line-clamp-1 h-fit text-[10px] font-semibold opacity-50 group-hover:visible group-focus:visible">
        {shortTime.format(new Date(data.createdAt))}
      </span>
      {mode === "read" && <p key={data.id}>{data.content}</p>}
      {mode === "edit" && (
        <input type="text" defaultValue={data.content} className="d-input" />
      )}
      <MessageGroupPopup
        onEdit={() => {
          setMode("edit");
        }}
        onDelete={() => {}}
        onMore={() => {}}
      />
    </div>
  );
}
