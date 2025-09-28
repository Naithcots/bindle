import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "../trpc";

export const usersRouter = router({
  searchProfiles: protectedProcedure
    .input(z.object({ nickname: z.string().min(1) }))
    .query(async ({ input: { nickname }, ctx: { prisma, user } }) => {
      const profiles = await prisma.profile.findMany({
        where: {
          nickname: { contains: nickname, mode: "insensitive" },
          userId: { not: user.id },
        },
        include: {
          user: {
            select: {
              receivedFriendRequests: { where: { senderId: user.id }, take: 1 },
            },
          },
        },
      });

      const response = profiles.map(({ user, ...rest }) => ({
        ...rest,
        meta: {
          friends: user.receivedFriendRequests[0] ?? null,
        },
      }));

      return response;
    }),
  sendFriendRequest: protectedProcedure
    .input(z.object({ userId: z.string() }))
    .mutation(async ({ input: { userId }, ctx: { prisma, user } }) => {
      try {
        await prisma.friend.create({
          data: {
            senderId: user.id,
            recipientId: userId,
            status: "PENDING",
          },
        });
      } catch {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Friend request already sent",
        });
      }
    }),
});
