import type { inferOutput } from "@trpc/tanstack-react-query";
import { type PendingMessage } from "../$channelId.chat.index";
import { trpcQuery } from "../../../../../../../lib/trpc";
import { useAuth } from "../../../../../../providers/auth/auth-context";
import Message from "./Message";

interface MessageListProps {
  messages: inferOutput<typeof trpcQuery.channels.messages>["data"];
  pendingMessages: PendingMessage[];
}

export default function MessageList({
  messages,
  pendingMessages,
}: MessageListProps) {
  const { user } = useAuth();

  return (
    <>
      {messages.length === 0 && (
        <p className="text-base-content text-center opacity-50">
          No messages yet. Start the conversation!
        </p>
      )}
      {messages.map((message) => (
        <Message
          key={message.id}
          content={{ text: message.content }}
          sender={{
            isOwner: message.authorId === user?.id,
            nickname: message.sender?.nickname ?? "?",
          }}
          createdAt={message.createdAt}
        />
      ))}
      {pendingMessages.map((msg) => (
        <Message
          key={msg.tempId}
          content={{ text: msg.content }}
          sender={{
            isOwner: true,
            nickname: user?.profile.nickname ?? "You",
          }}
          createdAt={new Date().toISOString()}
        />
      ))}
      {/* {[...Array(100)].map((_, i) => (
        <div key={i}>
          <div className="mb-1 flex items-center gap-2">
            <span className={`font-bold`}>{"User" + (i + 1)}</span>
            <span className="opacity-35">
              ({new Date().toLocaleTimeString()})
            </span>
          </div>
          <div>{"Message content for user " + (i + 1)}</div>
        </div>
      ))} */}
    </>
  );
}
