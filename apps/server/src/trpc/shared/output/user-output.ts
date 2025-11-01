import z from "zod";

export const userOutput = z.object({
  id: z.string(),
  email: z.email(),
  nickname: z.string(),
  avatarUrl: z.url().nullable(),
  serverCount: z.number(),
});
