import type { paths } from "@repo/types/openapi";
// import type { trpc } from "@/lib/singletons";

// type MessageOutput = inferOutput<typeof trpc.channels.messages>["data"][number];

// export interface SentMessage extends MessageOutput {
//   type: "sent";
// }

// export interface PendingMessage extends MessageOutput {
//   type: "pending";
//   tempId: string;
// }

// export type Message = SentMessage | PendingMessage;

export type MessageGroup = {
  id: string;
  createdAt: string;
  updatedAt: string;
  // messages: Message[];
  authorId: string;
  sender: {
    nickname: string;
    avatarUrl: string | null;
  };
};

export type AuthUser =
  paths["/auth/current"]["get"]["responses"]["200"]["content"]["application/json"];
