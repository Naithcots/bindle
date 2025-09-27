import type {
  ClientToServerMessage,
  ServerToClientMessage,
} from "@repo/types/ws";
import {
  useQueryClient,
  useSuspenseInfiniteQuery,
} from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { isoDateDiff } from "../../../../../../lib/isoDateDiff";
import { trpcQuery } from "../../../../../../lib/trpc";
import MessageInput from "./-components/Input";
import MessageList from "./-components/MessageList";

export interface PendingMessage {
  id: string | null;
  tempId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export type Message = {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type MessageGroup = {
  id: string;
  createdAt: string;
  updatedAt: string;
  channelId: string | null;
  messages: Message[];
  authorId: string;
  conversationId: string | null;
  sender: {
    id: string;
    nickname: string;
    bio: string;
    avatarUrl: string | null;
    userId: string;
  };
};

export const MESSAGE_LIMIT = 50;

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
  const queryClient = useQueryClient();
  const messagePagesQuery = useSuspenseInfiniteQuery(
    trpcQuery.channels.messages.infiniteQueryOptions(
      {
        channelId,
        limit: MESSAGE_LIMIT,
        cursor: null,
      },
      {
        select: (data) => ({
          pages: [...data.pages]
            .reverse()
            .map((page) => ({ ...page, data: [...page.data].reverse() })),
          pageParams: [...data.pageParams].reverse(),
        }),
        getNextPageParam: (lastPage) => lastPage.nextCursor,
      },
    ),
  );
  const wsRef = useRef<WebSocket | null>(null);

  const [pendingMessages, setPendingMessages] = useState<PendingMessage[]>([]);

  const addPendingMessage = (tempId: string, content: string) => {
    const now = new Date().toISOString();
    setPendingMessages((prev) => [
      ...prev,
      {
        id: null,
        tempId,
        content,
        updatedAt: now,
        createdAt: now,
      },
    ]);
  };
  const removePendingMessage = (tempId: string) => {
    setPendingMessages((prev) => prev.filter((msg) => msg.tempId !== tempId));
  };

  const handleLoadMore = () => {
    const { hasNextPage, isFetchingNextPage, fetchNextPage } =
      messagePagesQuery;
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  useEffect(() => {
    const ws = new WebSocket(import.meta.env.VITE_WS_URL!);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("WebSocket connection established");
      const data: ClientToServerMessage = {
        type: "channel:join",
        payload: { channelId, token: localStorage.getItem("token")! },
      };
      ws.send(JSON.stringify(data));
    };

    ws.onmessage = async (event) => {
      const data: ServerToClientMessage = JSON.parse(event.data);
      console.log("Message received:", data);

      if (data.type === "channel:message:new") {
        const newMessage = data.payload;

        removePendingMessage(newMessage.tempId);

        queryClient.setQueryData(
          trpcQuery.channels.messages.infiniteQueryKey({
            channelId,
            limit: MESSAGE_LIMIT,
          }),
          (old) => {
            if (!old)
              return {
                pages: [
                  {
                    data: [{ ...newMessage.data }],
                    nextCursor: newMessage.data.id,
                  },
                ],
                pageParams: [null],
              };

            const exists = old.pages.some((page) =>
              page.data.some((msg) => msg.id === newMessage.data.id),
            );
            if (exists) return old;

            let firstPage = old.pages[0];
            firstPage.data = firstPage.data.filter(
              (msg) => msg.id !== newMessage.data.id,
            );
            firstPage = {
              data: [{ ...newMessage.data }, ...firstPage.data],
              nextCursor: firstPage.nextCursor,
            };
            return {
              pages: [firstPage, ...old.pages.slice(1)],
              pageParams: old.pageParams,
            };
          },
        );
      }
    };

    ws.onclose = () => {
      console.log("WebSocket connection closed");
      // const data: ClientToServerMessage = {
      //   type: "channel:leave",
      //   payload: { channelId },
      // };
      // ws.send(JSON.stringify(data));
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        const data: ClientToServerMessage = {
          type: "channel:leave",
          payload: { channelId },
        };
        ws.send(JSON.stringify(data));
        ws.close();
      }
    };
  }, [channelId, queryClient]);

  const messageGroupList = useMemo(() => {
    const joinedMessages = messagePagesQuery.data.pages.flatMap(
      (page) => page.data,
    );
    const messageGroupList: MessageGroup[] = [];
    for (const message of joinedMessages) {
      const lastGroup = messageGroupList[messageGroupList.length - 1];
      if (
        lastGroup &&
        lastGroup.authorId === message.authorId &&
        isoDateDiff(lastGroup.messages.at(-1)!.createdAt, message.createdAt) <
          60_000
      ) {
        lastGroup.messages.push({
          id: message.id,
          content: message.content,
          createdAt: message.createdAt,
          updatedAt: message.updatedAt,
        });
      } else {
        const { content, ...rest } = message;
        messageGroupList.push({
          messages: [
            {
              id: message.id,
              content,
              createdAt: message.createdAt,
              updatedAt: message.updatedAt,
            },
          ],
          ...rest,
        });
      }
    }
    return messageGroupList;
  }, [messagePagesQuery.data]);

  return (
    <article className="relative flex grow flex-col overflow-y-hidden">
      <div className="relative flex grow flex-col overflow-y-hidden">
        <MessageList
          messageGroups={messageGroupList}
          pendingMessages={pendingMessages}
          onLoadMore={handleLoadMore}
        />
      </div>
      <div className="from-base-200 h-16 bg-gradient-to-t via-transparent to-transparent" />
      <section className="px-4 pb-4">
        <MessageInput
          wsRef={wsRef}
          channelId={channelId}
          addPendingMessage={addPendingMessage}
        />
      </section>
    </article>
  );
}
