import {
  useMutation,
  useQueryClient,
  useSuspenseInfiniteQuery,
} from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { isoDateDiff } from "../../../../../../lib/isoDateDiff";
import { trpcQuery } from "../../../../../../lib/trpc";
import useChat from "../../../../../hooks/useChat";
import { useAuth } from "../../../../../providers/auth/auth-context";
import type {
  Message,
  MessageGroup,
  PendingMessage,
} from "../../../../../types";
import MessageInput from "./-components/Input";
import MessageList from "./-components/MessageList";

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
  const { user } = useAuth();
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

  const [pendingMessages, setPendingMessages] = useState<PendingMessage[]>([]);
  const addPendingMessage = (tempId: string, content: string) => {
    const now = new Date().toISOString();
    setPendingMessages((prev) => [
      ...prev,
      {
        id: tempId,
        tempId,
        type: "pending" as const,
        channelId,
        conversationId: null,
        content,
        updatedAt: now,
        createdAt: now,
        authorId: user!.id,
        sender: {
          id: user!.id,
          nickname: user!.profile.nickname,
          bio: "",
          avatarUrl: user!.profile.avatarUrl,
          userId: user!.id,
        },
      },
    ]);
  };
  const removePendingMessage = (tempId: string) => {
    setPendingMessages((prev) => prev.filter((msg) => msg.tempId !== tempId));
  };

  const sendMessageMutation = useMutation(
    trpcQuery.messages.create.mutationOptions(),
  );

  const handleLoadMore = () => {
    const { hasNextPage, isFetchingNextPage, fetchNextPage } =
      messagePagesQuery;
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  useChat({
    options: { type: "channel", id: channelId },
    actions: {
      onMessage: (message) => {
        switch (message.type) {
          case "room:new-message": {
            const { data: newMessage, tempId } = message.payload;
            if (newMessage.authorId === user!.id) {
              removePendingMessage(tempId);
            }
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
                        data: [newMessage],
                        nextCursor: newMessage.id,
                      },
                    ],
                    pageParams: [null],
                  };

                const exists = old.pages.some((page) =>
                  page.data.some((msg) => msg.id === newMessage.id),
                );
                if (exists) return old;

                let firstPage = old.pages[0];
                firstPage.data = firstPage.data.filter(
                  (msg) => msg.id !== newMessage.id,
                );
                firstPage = {
                  data: [newMessage, ...firstPage.data],
                  nextCursor: firstPage.nextCursor,
                };
                return {
                  pages: [firstPage, ...old.pages.slice(1)],
                  pageParams: old.pageParams,
                };
              },
            );
            return;
          }
          case "room:update-message": {
            messagePagesQuery.refetch();
            return;
          }
          case "room:delete-message": {
            messagePagesQuery.refetch();
            return;
          }
        }
      },
    },
  });

  const handleSendMessage = (content: string) => {
    const tempId = Math.random().toString(36);
    addPendingMessage(tempId, content);
    sendMessageMutation.mutate({
      meta: { type: "channel", id: channelId },
      tempId,
      content,
    });
  };

  const messageGroupList = useMemo(() => {
    const messageGroupList: MessageGroup[] = [];

    const joinedMessages: Message[] = [
      ...messagePagesQuery.data.pages
        .flatMap((page) => page.data)
        .map((msg) => ({ ...msg, type: "sent" as const })),
      ...pendingMessages.map((msg) => ({ ...msg, type: "pending" as const })),
    ].sort((a, b) =>
      a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0,
    );

    for (const message of joinedMessages) {
      const lastGroup = messageGroupList[messageGroupList.length - 1];
      if (
        lastGroup &&
        lastGroup.authorId === message.authorId &&
        isoDateDiff(lastGroup.messages.at(-1)!.createdAt, message.createdAt) <
          60_000
      ) {
        lastGroup.messages.push(message);
      } else {
        messageGroupList.push({
          messages: [message],
          ...message,
        });
      }
    }

    return messageGroupList;
  }, [messagePagesQuery.data, pendingMessages]);

  return (
    <article className="relative flex grow flex-col overflow-y-hidden">
      <div className="relative my-3 flex grow flex-col overflow-y-hidden">
        <MessageList
          messageGroups={messageGroupList}
          onLoadMore={handleLoadMore}
          // actions={{
          //   afterEdit: () => messagePagesQuery.refetch(),
          //   afterRemove: () => messagePagesQuery.refetch(),
          // }}
        />
      </div>
      <section className="px-4 pb-4">
        <MessageInput onSend={handleSendMessage} />
      </section>
    </article>
  );
}
