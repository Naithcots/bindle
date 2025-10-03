import { ArrowDownIcon } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useAuth } from "../../../../../../providers/auth/auth-context";
import type { MessageGroup as TMessageGroup } from "../../../../../../types";
import MessageGroup from "./MessageGroup";

interface MessageListProps {
  messageGroups: TMessageGroup[];
  onLoadMore: () => void;
  actions?: {
    afterEdit?: (messageId: string) => void;
    afterRemove?: (messageId: string) => void;
  };
}

export default function MessageList({
  messageGroups,
  onLoadMore,
  actions,
}: MessageListProps) {
  const { user } = useAuth();
  const ref = useRef<HTMLDivElement | null>(null);
  const scrollHeightTracker = useRef<number | null>(null);
  const lastMessageGroupInfo = useRef<{ id: string; count: number } | null>(
    null,
  );
  const isAtBottom = useRef(true);
  const [showScrollButton, setShowScrollButton] = useState(false);

  const scrollToNewest = (behavior: ScrollBehavior = "auto") => {
    ref.current?.scrollTo({
      top: ref.current.scrollHeight,
      behavior,
    });
  };

  useLayoutEffect(() => {
    const latestMessageGroup = messageGroups[messageGroups.length - 1];
    if (!latestMessageGroup) return;

    // If new message has been added
    if (
      latestMessageGroup.id !== lastMessageGroupInfo.current?.id ||
      (latestMessageGroup.id === lastMessageGroupInfo.current.id &&
        latestMessageGroup.messages.length !==
          lastMessageGroupInfo.current.count)
    ) {
      const isAuthor = latestMessageGroup?.authorId === user?.id;

      if (isAtBottom.current) {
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
  }, [messageGroups, user?.id]);

  useLayoutEffect(() => {
    const container = ref.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollHeight, scrollTop, clientHeight } = container;
      isAtBottom.current =
        scrollHeight - clientHeight - scrollTop < clientHeight / 4;

      if (scrollHeight > clientHeight && scrollTop < 20) {
        scrollHeightTracker.current = scrollHeight;
        onLoadMore();
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => {
      container.removeEventListener("scroll", handleScroll);
    };
  }, [onLoadMore]);

  useEffect(() => {
    scrollToNewest();

    const latestMessageGroup = messageGroups[messageGroups.length - 1];
    if (!latestMessageGroup) return;

    if (!lastMessageGroupInfo.current) {
      lastMessageGroupInfo.current = {
        id: latestMessageGroup?.id ?? "",
        count: latestMessageGroup?.messages.length ?? 0,
      };
      return;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        ref={ref}
        className="relative flex flex-col gap-y-4 overflow-y-auto"
      >
        {messageGroups.map((messageGroup) => (
          <MessageGroup
            key={messageGroup.id}
            messages={messageGroup.messages}
            sender={{
              isOwner: messageGroup.authorId === user?.id,
              nickname: messageGroup.sender?.nickname ?? "?",
              avatarUrl: messageGroup.sender?.avatarUrl,
            }}
            createdAt={messageGroup.createdAt}
            actions={actions}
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
