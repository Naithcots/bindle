import { useEffect, useState } from "react";
import type { MessageGroup } from "../$channelId.chat.index";
import Avatar from "../../../../../../components/avatar";

interface MessageProps {
  sender: {
    isOwner: boolean;
    nickname: string;
    avatarUrl?: string;
  };
  messages: MessageGroup["messages"];
  createdAt: string;
}

const intervals = [
  [1000 * 60, 1000], // every second for a minute
  [1000 * 60 * 60, 1000 * 60], // every minute for an hour
  [1000 * 60 * 60 * 24, 1000 * 60 * 60], // every hour for a day
];

const relativeTime = new Intl.RelativeTimeFormat("en-US", {
  localeMatcher: "best fit",
  numeric: "auto",
  style: "short",
});
const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "2-digit",
  day: "2-digit",
  year: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});
const shortTime = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
});

const getFormattedDate = (date: Date) => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  if (diff < 1000) {
    return "now";
  }

  const seconds = Math.round(diff / 1000);

  if (seconds < 60) {
    return relativeTime.format(seconds * -1, "seconds");
  }

  const minutes = Math.round(diff / (1000 * 60));
  if (minutes < 60) {
    return relativeTime.format(minutes * -1, "minute");
  }

  const hours = Math.round(diff / (1000 * 60 * 60));
  if (hours < 24) {
    return relativeTime.format(hours * -1, "hours");
  }

  return shortDate.format(date);
};

export default function MessageGroup({
  messages,
  sender,
  createdAt,
}: MessageProps) {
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
      <div className="hover:bg-base-200 col-span-2 grid w-full grid-cols-subgrid items-center px-4 py-0.5">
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
          <p key={firstMessage.id} className="">
            {firstMessage.content}
          </p>
        </div>
      </div>
      {restMessages.map((message) => (
        <div
          key={message.id}
          className="hover:bg-base-200 group col-span-2 grid w-full grid-cols-subgrid items-center px-4 py-0.5"
        >
          <span className="invisible line-clamp-1 h-fit text-[10px] font-semibold opacity-50 group-hover:visible">
            {shortTime.format(new Date(message.createdAt))}
          </span>
          <p key={message.id}>{message.content}</p>
        </div>
      ))}
    </article>
  );
}
