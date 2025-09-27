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

const { format: rtfFormat } = new Intl.RelativeTimeFormat("en-US", {
  style: "long",
});
const { format: shortDateFormat } = new Intl.DateTimeFormat("en-US", {
  month: "2-digit",
  day: "2-digit",
  year: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});
const { format: shortTimeFormat } = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
});

const getFormattedDate = (date: Date) => {
  const now = new Date();
  const diff = date.getTime() - now.getTime();

  const seconds = Math.round(diff / 1000);
  if (Math.abs(seconds) < 60) {
    return rtfFormat(seconds, "second");
  }

  const minutes = Math.round(diff / (1000 * 60));
  if (Math.abs(minutes) < 60) {
    return rtfFormat(minutes, "minute");
  }

  const hours = Math.round(diff / (1000 * 60 * 60));
  if (Math.abs(hours) < 24) {
    return rtfFormat(hours, "hour");
  }

  return shortDateFormat(date);
};

export default function MessageGroup({
  messages,
  sender,
  createdAt,
}: MessageProps) {
  const firstMessage = messages[0];
  const restMessages = messages.slice(1);

  const date = getFormattedDate(new Date(createdAt));

  return (
    <article className="grid grid-cols-[4rem_1fr] gap-x-5">
      <div className="hover:bg-base-200 col-span-2 grid w-full grid-cols-subgrid px-4 py-0.5">
        <Avatar
          name={sender.nickname}
          src={sender.avatarUrl ?? null}
          size="lg"
        />
        <div>
          <p
            className={`font-semibold ${sender.isOwner ? "text-primary" : ""}`}
          >
            {sender.nickname}{" "}
            <span className="text-base-content text-xs opacity-35">{date}</span>
          </p>
          <p key={firstMessage.id} className="">
            {firstMessage.content}
          </p>
        </div>
      </div>
      {restMessages.map((message) => (
        <div
          key={message.id}
          className="hover:bg-base-200 group col-span-2 grid w-full grid-cols-subgrid px-4 py-0.5"
        >
          <span className="invisible line-clamp-1 text-xs opacity-50 group-hover:visible">
            {shortTimeFormat(new Date(message.createdAt))}
          </span>
          <p key={message.id}>{message.content}</p>
        </div>
      ))}
    </article>
  );
}
