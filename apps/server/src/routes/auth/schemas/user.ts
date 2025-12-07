import z from "zod";

export const User = z.object({
  id: z.string(),
  email: z.email(),
  nickname: z.string(),
  avatarUrl: z.url().nullable(),
});
