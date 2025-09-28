import type { inferOutput } from "@trpc/tanstack-react-query";
import type { trpcQuery } from "../lib/trpc";

type MessageOutput = inferOutput<
  typeof trpcQuery.channels.messages
>["data"][number];

export interface SentMessage extends MessageOutput {
  type: "sent";
}

export interface PendingMessage extends MessageOutput {
  type: "pending";
  tempId: string;
}

export type Message = SentMessage | PendingMessage;

export type MessageGroup = {
  id: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
  authorId: string;
  sender: {
    id: string;
    nickname: string;
    bio: string;
    avatarUrl: string | null;
    userId: string;
  };
};
