import z from "zod";

export const Server = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  createdAt: z.date(),
  memberCount: z.number(),
  channelCount: z.number(),
});

export type Server = z.infer<typeof Server>;
