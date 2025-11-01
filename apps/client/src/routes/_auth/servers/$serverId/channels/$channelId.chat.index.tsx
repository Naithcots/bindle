import {
  useQueryClient,
  useSuspenseInfiniteQuery,
} from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
import { isoDateDiff } from "@/lib/isoDateDiff";
import { api, trpc } from "@/lib/singletons";
import useChat from "../../../../../hooks/useChat";
import { useAuth } from "../../../../../providers/auth/auth-context";
import type {
  Message,
  MessageGroup,
  PendingMessage,
} from "../../../../../types";
import Editor from "./-components/Editor";
import MessageList from "./-components/MessageList";

export const MESSAGE_LIMIT = 30;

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
  const { data, hasNextPage, isFetchingNextPage, refetch, fetchNextPage } =
    useSuspenseInfiniteQuery(
      trpc.channels.messages.infiniteQueryOptions(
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
          refetchOnWindowFocus: false,
        },
      ),
    );

  const [pendingMessages, setPendingMessages] = useState<PendingMessage[]>([]);
  const addPendingMessage = (tempId: string, content: string) => {
    if (!user) return;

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
        attachments: [],
        updatedAt: now,
        createdAt: now,
        authorId: user.id,
        sender: {
          nickname: user.nickname,
          avatarUrl: user.avatarUrl,
        },
      },
    ]);
  };
  const removePendingMessage = (tempId: string) => {
    setPendingMessages((prev) => prev.filter((msg) => msg.tempId !== tempId));
  };

  const sendMessageMutation = api.useMutation("post", "/messages");

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  useChat({
    options: { type: "channel", id: channelId },
    actions: {
      onMessage: (message) => {
        switch (message.type) {
          case "room:new-message": {
            const { data: newMessage, tempId } = message.payload;
            if (newMessage.authorId === user?.id) {
              removePendingMessage(tempId);
            }
            queryClient.setQueryData(
              trpc.channels.messages.infiniteQueryKey({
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
            refetch();
            return;
          }
          case "room:delete-message": {
            refetch();
            return;
          }
        }
      },
    },
  });

  const handleSendMessage = async (content: string, attachments: File[]) => {
    const tempId = Math.random().toString(36);
    addPendingMessage(tempId, content);

    const form = new FormData();
    form.append("metaId", channelId);
    form.append("metaType", "channel");
    form.append("tempId", tempId);
    form.append("contents", content);
    attachments.forEach((file) => {
      form.append("files", file);
    });

    sendMessageMutation.mutate({
      body: form,
    });
  };

  const messageGroupList = useMemo(() => {
    const messageGroupList: MessageGroup[] = [];

    const joinedMessages: Message[] = [
      ...data.pages
        .flatMap((page) => page.data)
        .map((msg) => ({ ...msg, type: "sent" as const })),
      ...pendingMessages.map((msg) => ({ ...msg, type: "pending" as const })),
    ].sort((a, b) =>
      a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0,
    );

    for (const message of joinedMessages) {
      const lastGroup = messageGroupList?.at(-1);
      const lastGroupLatestMessage = lastGroup?.messages.at(-1);

      if (
        lastGroup &&
        lastGroup.authorId === message.authorId &&
        lastGroupLatestMessage &&
        isoDateDiff(lastGroupLatestMessage.createdAt, message.createdAt) <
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
  }, [data.pages, pendingMessages]);

  console.log(messageGroupList);

  return (
    <article className="relative flex grow flex-col overflow-y-hidden">
      <div className="relative flex grow flex-col overflow-y-hidden pt-3">
        <MessageList
          messageGroups={messageGroupList}
          hasMore={hasNextPage}
          onLoadMore={handleLoadMore}
        />
      </div>
      <Editor onSend={handleSendMessage} />
    </article>
  );
}
