import { ArrowDownIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  type MessageGroup,
  type PendingMessage,
} from "../$channelId.chat.index";
import { useAuth } from "../../../../../../providers/auth/auth-context";
import Message from "./Message";

interface MessageListProps {
  // messages: inferOutput<typeof trpcQuery.channels.messages>["data"];
  messages: MessageGroup[];
  pendingMessages: PendingMessage[];
  onLoadMore: () => void;
}

export default function MessageList({
  messages,
  pendingMessages,
  onLoadMore,
}: MessageListProps) {
  const { user } = useAuth();
  const ref = useRef<HTMLDivElement | null>(null);
  const scrollHeightTracker = useRef<number | null>(null);
  const lastMessageGroupInfo = useRef<{ id: string; count: number } | null>(
    null,
  );
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [showScrollButton, setShowScrollButton] = useState(false);

  const scrollToNewest = (behavior: ScrollBehavior = "auto") => {
    console.log(ref.current, ref.current?.scrollHeight);
    ref.current?.scrollTo({
      top: ref.current.scrollHeight,
      behavior,
    });
  };

  useEffect(() => {
    const latestMessageGroup = messages[messages.length - 1];

    if (!lastMessageGroupInfo.current) {
      lastMessageGroupInfo.current = {
        id: latestMessageGroup?.id ?? "",
        count: latestMessageGroup?.messages.length ?? 0,
      };
      return;
    }

    console.log("1");
    console.log(lastMessageGroupInfo.current, latestMessageGroup);

    // If new message has been added
    if (
      latestMessageGroup.id !== lastMessageGroupInfo.current?.id ||
      (latestMessageGroup.id === lastMessageGroupInfo.current.id &&
        latestMessageGroup.messages.length !==
          lastMessageGroupInfo.current.count)
    ) {
      const isAuthor = latestMessageGroup?.authorId === user?.id;

      if (isAtBottom) {
        console.log("scrolling to newest");
        scrollToNewest("smooth");
      } else if (!isAuthor) {
        setShowScrollButton(true);
      }

      lastMessageGroupInfo.current = {
        id: latestMessageGroup.id,
        count: latestMessageGroup.messages.length,
      };
      return;
    }

    // If fetched older messages
    if (scrollHeightTracker.current !== null && ref.current) {
      const newScrollHeight = ref.current.scrollHeight;
      const heightDiff = newScrollHeight - scrollHeightTracker.current;
      ref.current.scrollTop += heightDiff;
      scrollHeightTracker.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    scrollToNewest("instant");

    const handleScroll = () => {
      const { scrollHeight, scrollTop, clientHeight } = container;
      setIsAtBottom(scrollHeight - clientHeight - scrollTop < clientHeight / 4);

      if (scrollHeight > clientHeight && scrollTop < 20) {
        scrollHeightTracker.current = scrollHeight;
        onLoadMore();
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => {
      container.removeEventListener("scroll", handleScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);

  if (messages.length === 0) {
    return (
      <p className="text-base-content text-center opacity-50">
        No messages yet. Start the conversation!
      </p>
    );
  }

  return (
    <>
      <section
        ref={ref}
        className="relative flex flex-col gap-y-4 overflow-y-auto"
      >
        {messages.map((message) => (
          <Message
            key={message.id}
            content={message.messages}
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
            content={[msg.content]}
            sender={{
              isOwner: true,
              nickname: user?.profile.nickname ?? "You",
            }}
            createdAt={new Date().toISOString()}
          />
        ))}
      </section>
      {showScrollButton && (
        <div className="absolute bottom-0 w-full">
          <button
            onClick={() => {
              scrollToNewest("smooth");
              setShowScrollButton(false);
            }}
            className="d-btn d-btn-secondary mx-auto block"
          >
            <span className="inline-flex items-center gap-x-1">
              New messages <ArrowDownIcon size={20} />
            </span>
          </button>
        </div>
      )}
    </>
  );
}
