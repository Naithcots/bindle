import z from "zod";

export const messageOutput = z.object({
  id: z.string(),
  content: z.string(),
  attachments: z.array(
    z.object({
      id: z.string(),
      url: z.url(),
      mimeType: z.string(),
      size: z.number(),
    }),
  ),
  sender: z.object({
    nickname: z.string(),
    avatarUrl: z.url().nullable(),
  }),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  authorId: z.string(),
  channelId: z.string().nullable(),
  conversationId: z.string().nullable(),
});
