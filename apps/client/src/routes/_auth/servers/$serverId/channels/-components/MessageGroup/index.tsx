import { useEffect, useState } from "react";
import Avatar from "../../../../../../../components/avatar";
import type { MessageGroup as MessageGroupType } from "../../../../../../../types";
import { getFormattedDate, intervals } from "./lib";
import Message from "./Message";

interface MessageGroupProps {
  sender: {
    isOwner: boolean;
    nickname: string;
    avatarUrl: string | null;
  };
  messages: MessageGroupType["messages"];
  createdAt: string;
  actions?: {
    afterEdit?: (messageId: string) => void;
    afterRemove?: (messageId: string) => void;
  };
}

export default function MessageGroup({
  messages,
  sender,
  createdAt,
  actions,
}: MessageGroupProps) {
  const firstMessage = messages[0];
  const restMessages = messages.slice(1);

  const [groupDate, setGroupDate] = useState(
    getFormattedDate(new Date(createdAt)),
  );

  useEffect(() => {
    let interval: NodeJS.Timeout;
    const diff = Date.now() - new Date(createdAt).getTime();

    for (const [maxRange, delay] of intervals) {
      if (diff < maxRange) {
        interval = setInterval(() => {
          setGroupDate(getFormattedDate(new Date(createdAt)));
        }, delay);
      }
    }

    return () => {
      clearInterval(interval);
    };
  }, [createdAt]);

  return (
    <article className="grid grid-cols-[4rem_1fr] gap-x-3">
      <div
        tabIndex={-1}
        className="hover:bg-base-200 focus:bg-base-200 group relative col-span-2 grid w-full grid-cols-subgrid px-4 py-0.5"
      >
        <Avatar name={sender.nickname} src={sender.avatarUrl ?? null} />
        <div>
          <p
            className={`font-semibold ${sender.isOwner ? "text-primary" : ""}`}
          >
            {sender.nickname}{" "}
            <span className="text-base-content text-xs opacity-35">
              {groupDate}
            </span>
          </p>
          <Message
            data={firstMessage}
            variant="first"
            isAuthor={sender.isOwner}
            actions={actions}
          />
        </div>
      </div>
      {restMessages.map((message) => (
        <Message
          key={message.id}
          data={message}
          variant="rest"
          isAuthor={sender.isOwner}
          actions={actions}
        />
      ))}
    </article>
  );
}
