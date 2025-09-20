import {
  useQueryClient,
  useSuspenseInfiniteQuery,
} from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";
import { trpcQuery } from "../../../../../../lib/trpc";
import { useAuth } from "../../../../../providers/auth/auth-context";
import MessageInput from "./-components/Input";
import MessageList from "./-components/MessageList";

export interface PendingMessage {
  id: string | null;
  tempId: string;
  content: string;
}

export const MESSAGE_LIMIT = 25;

export const Route = createFileRoute(
  "/_auth/servers/$serverId/channels/$channelId/chat/",
)({
  loader: async ({ context: { queryClient, trpc }, params: { channelId } }) => {
    await queryClient.ensureInfiniteQueryData(
      trpc.channels.messages.infiniteQueryOptions({
        channelId,
        limit: MESSAGE_LIMIT,
        cursor: null,
      }),
    );
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { channelId } = Route.useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const messagesQuery = useSuspenseInfiniteQuery(
    trpcQuery.channels.messages.infiniteQueryOptions(
      {
        channelId,
        limit: MESSAGE_LIMIT,
        cursor: null,
      },
      {
        getNextPageParam: (lastPage) => lastPage.nextCursor,
        select: (data) => ({
          pages: [...data.pages]
            .reverse()
            .map((page) => ({ ...page, data: [...page.data].reverse() })),
          pageParams: [...data.pageParams].reverse(),
        }),
      },
    ),
  );
  const wsRef = useRef<WebSocket | null>(null);
  const scrollListRef = useRef<HTMLElement | null>(null);
  const fetchNextMessagesObserver = useInView();

  const [showScrollButton, setShowScrollButton] = useState(false);
  const [pendingMessages, setPendingMessages] = useState<
    { id: string | null; tempId: string; content: string }[]
  >([]);

  const addPendingMessage = (tempId: string, content: string) => {
    setPendingMessages((prev) => [...prev, { id: null, tempId, content }]);
  };
  const removePendingMessage = (tempId: string) => {
    setPendingMessages((prev) => prev.filter((msg) => msg.tempId !== tempId));
  };

  const scrollMessagesToNewest = (behavior: ScrollBehavior) => {
    scrollListRef.current?.scrollTo({
      top: scrollListRef.current.scrollHeight,
      behavior,
    });
  };

  useEffect(() => {
    if (!scrollListRef.current) return;
    scrollMessagesToNewest("instant");
  }, [scrollListRef]);

  useEffect(() => {
    const ws = new WebSocket(import.meta.env.VITE_WS_URL!);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("WebSocket connection established");
      ws.send(
        JSON.stringify({
          type: "joinChannel",
          payload: { channelId, token: localStorage.getItem("token") },
        }),
      );
    };

    ws.onmessage = async (event) => {
      const data = JSON.parse(event.data) as { type: string; payload: unknown };
      console.log("Received message:", data);

      if (data.type === "newMessage") {
        queryClient.invalidateQueries(
          trpcQuery.channels.messages.infiniteQueryFilter({
            channelId,
          }),
        );

        const message = data.payload as {
          tempId: string;
          content: string;
          id: string;
          authorId: string;
        };

        removePendingMessage(message.tempId);
      }
    };

    ws.onclose = () => {
      console.log("WebSocket connection closed");
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({ type: "leaveChannel", payload: { channelId } }),
        );
        ws.close();
      }
    };
  }, [queryClient, channelId, user]);

  useEffect(() => {
    if (
      fetchNextMessagesObserver.inView &&
      messagesQuery.hasNextPage &&
      !messagesQuery.isFetchingNextPage
    ) {
      console.log("Fetching next page...");
      messagesQuery.fetchNextPage();
    }
  }, [fetchNextMessagesObserver.inView, messagesQuery]);

  return (
    <article className="relative flex h-full flex-col px-4 pt-2 pb-4">
      <div className="relative h-full overflow-hidden">
        <section
          ref={scrollListRef}
          className="relative flex h-full grow flex-col gap-y-4 overflow-y-auto"
        >
          <div ref={fetchNextMessagesObserver.ref} className="block w-full" />
          <MessageList
            messages={messagesQuery.data.pages.flatMap((page) => page.data)}
            pendingMessages={pendingMessages}
          />
        </section>
        {showScrollButton && (
          <div className="absolute bottom-0 w-full">
            <button
              onClick={() => {
                scrollMessagesToNewest("smooth");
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
      </div>
      <section className="mt-4">
        <MessageInput
          wsRef={wsRef}
          channelId={channelId}
          addPendingMessage={addPendingMessage}
          scrollMessagesToNewest={scrollMessagesToNewest}
        />
      </section>
    </article>
  );
}
