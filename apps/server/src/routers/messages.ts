import { z } from "zod";
import { protectedProcedure, router } from "../trpc";

export const messagesRouter = router({
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        content: z.string().min(1).max(4096),
      }),
    )
    .mutation(async ({ input: { id, content }, ctx: { prisma, user } }) => {
      const message = await prisma.message.update({
        where: {
          id,
          authorId: user.id,
        },
        data: {
          content,
        },
      });
      return message;
    }),
  delete: protectedProcedure
    .input(z.string())
    .mutation(async ({ input, ctx: { prisma, user } }) => {
      await prisma.message.delete({
        where: {
          id: input,
          authorId: user.id,
        },
      });
      return { success: true };
    }),
});
