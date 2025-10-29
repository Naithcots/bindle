import { ArrowDownIcon } from "lucide-react";
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useAuth } from "../../../../../../providers/auth/auth-context";
import type { MessageGroup as TMessageGroup } from "../../../../../../types";
import MessageGroup from "./MessageGroup";

interface MessageListProps {
  messageGroups: TMessageGroup[];
  onLoadMore: () => void;
}

function getFirstMessageId(messageGroups: TMessageGroup[]) {
  return messageGroups[0]?.messages[0]?.id ?? null;
}

function getLastMessageId(messageGroups: TMessageGroup[]) {
  return messageGroups.at(-1)?.messages.at(-1)?.id ?? null;
}

export default function MessageList({
  messageGroups,
  onLoadMore,
}: MessageListProps) {
  const { user } = useAuth();
  const [isAtBottom, setIsAtBottom] = useState(true);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const firstMessageId = useRef<string | null>(null);
  const lastMessageId = useRef<string | null>(null);
  const savedScrollHeight = useRef<number | null>(null);

  const scrollToBottom = useEffectEvent((behavior: ScrollBehavior) => {
    containerRef.current?.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior,
    });
  });

  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const { scrollHeight, scrollTop, clientHeight } = containerRef.current;

    const atBottom = scrollHeight - clientHeight - scrollTop < clientHeight / 4;

    if (atBottom !== isAtBottom) {
      setIsAtBottom(atBottom);
    }

    if (scrollTop < 20) {
      savedScrollHeight.current = scrollHeight;
      onLoadMore();
    }
  }, [onLoadMore, isAtBottom]);

  useEffect(() => {
    containerRef.current?.addEventListener("scroll", handleScroll);
    return () => {
      containerRef.current?.removeEventListener("scroll", handleScroll);
    };
  }, [handleScroll]);

  useLayoutEffect(() => {
    if (!containerRef.current) return;

    const ro = new ResizeObserver(() => {
      scrollToBottom("instant");
    });

    ro.observe(containerRef.current);
    return () => {
      ro.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    // Track the last message ID on mount
    if (!firstMessageId.current || !lastMessageId.current) {
      firstMessageId.current = getFirstMessageId(messageGroups);
      lastMessageId.current = getLastMessageId(messageGroups);
      return;
    }

    // Scroll to maintain position when older messages are loaded
    const currentFirstMessageId = getFirstMessageId(messageGroups);
    if (firstMessageId.current !== currentFirstMessageId) {
      if (savedScrollHeight.current !== null && containerRef.current) {
        const newScrollHeight = containerRef.current.scrollHeight;
        const heightDiff = newScrollHeight - savedScrollHeight.current;
        containerRef.current.scrollTop += heightDiff;
        savedScrollHeight.current = null;
      }
      firstMessageId.current = currentFirstMessageId;
    }

    // Scroll to bottom if new messages have been added
    const currentLastMessageId = getLastMessageId(messageGroups);
    if (lastMessageId.current !== currentLastMessageId) {
      if (isAtBottom) {
        scrollToBottom("smooth");
      }
      lastMessageId.current = currentLastMessageId;
    }
  }, [messageGroups, isAtBottom]);

  if (messageGroups.length === 0) {
    return (
      <p className="text-base-content text-center opacity-50">
        No messages yet. Start the conversation!
      </p>
    );
  }

  return (
    <>
      <section
        ref={containerRef}
        className="relative flex flex-col gap-y-4 overflow-y-auto"
      >
        {messageGroups.map((messageGroup) => (
          <MessageGroup
            key={messageGroup.id}
            messages={messageGroup.messages}
            sender={{
              isOwner: messageGroup.authorId === user?.id,
              nickname: messageGroup.sender.nickname,
              avatarUrl: messageGroup.sender.avatarUrl,
            }}
            createdAt={messageGroup.createdAt}
          />
        ))}
      </section>
      {!isAtBottom && (
        <div className="absolute bottom-0 w-full">
          <button
            type="button"
            onClick={() => scrollToBottom("smooth")}
            className="d-btn d-btn-secondary mx-auto block"
          >
            <span className="inline-flex items-center gap-x-1">
              Back to bottom <ArrowDownIcon size={20} />
            </span>
          </button>
        </div>
      )}
    </>
  );
}
