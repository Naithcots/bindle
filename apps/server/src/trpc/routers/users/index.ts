import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "../../index.ts";

export const usersRouter = router({
  searchProfiles: protectedProcedure
    .input(z.object({ nickname: z.string().min(1) }))
    .query(async ({ input: { nickname }, ctx: { prisma, user } }) => {
      const users = await prisma.user.findMany({
        where: {
          profile: {
            nickname: { contains: nickname, mode: "insensitive" },
          },
          id: { not: user.id },
        },
        include: {
          profile: {
            include: { avatar: { select: { url: true } } },
          },
          receivedFriendRequests: {
            where: { senderId: user.id },
            take: 1,
          },
          sentFriendRequests: {
            where: { recipientId: user.id },
            take: 1,
          },
        },
      });

      const response = users.map(
        ({
          receivedFriendRequests,
          sentFriendRequests,
          profile: { id, avatar, nickname },
          id: userId,
        }) => ({
          id,
          nickname,
          avatarUrl: avatar?.url || null,
          userId,
          meta: {
            isFriend:
              receivedFriendRequests.some((f) => f.status === "ACCEPTED") ||
              sentFriendRequests.some((f) => f.status === "ACCEPTED"),
            requestSent: receivedFriendRequests.some(
              (f) => f.status === "PENDING",
            ),
            requestReceived: sentFriendRequests.some(
              (f) => f.status === "PENDING",
            ),
          },
        }),
      );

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
  cancelFriendRequest: protectedProcedure
    .input(z.object({ userId: z.string() }))
    .mutation(async ({ input: { userId }, ctx: { prisma, user } }) => {
      await prisma.friend.deleteMany({
        where: {
          senderId: user.id,
          recipientId: userId,
          status: "PENDING",
        },
      });
    }),
  acceptFriendRequest: protectedProcedure
    .input(z.object({ senderId: z.string() }))
    .mutation(async ({ input: { senderId }, ctx: { prisma, user } }) => {
      await prisma.friend.updateMany({
        where: {
          senderId: senderId,
          recipientId: user.id,
          status: "PENDING",
        },
        data: { status: "ACCEPTED" },
      });
    }),
  rejectFriendRequest: protectedProcedure
    .input(z.object({ senderId: z.string() }))
    .mutation(async ({ input: { senderId }, ctx: { prisma, user } }) => {
      await prisma.friend.updateMany({
        where: {
          senderId: senderId,
          recipientId: user.id,
          status: "PENDING",
        },
        data: { status: "REJECTED" },
      });
    }),
  removeFriend: protectedProcedure
    .input(z.object({ userId: z.string() }))
    .mutation(async ({ input: { userId }, ctx: { prisma, user } }) => {
      await prisma.friend.deleteMany({
        where: {
          OR: [
            { senderId: user.id, recipientId: userId },
            { senderId: userId, recipientId: user.id },
          ],
        },
      });
    }),
});
