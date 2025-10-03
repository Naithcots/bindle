import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getUrl } from "../lib/s3";
import { protectedProcedure, router } from "../trpc";

export const conversationsRouter = router({
  upsertDirect: protectedProcedure
    .input(z.object({ recipientUserId: z.string() }))
    .mutation(async ({ input: { recipientUserId }, ctx: { prisma, user } }) => {
      const existing = await prisma.conversation.findFirst({
        where: {
          type: "DIRECT",
          participants: {
            every: {
              id: { in: [user.id, recipientUserId] },
            },
          },
        },
      });

      if (!existing) {
        return prisma.conversation.create({
          data: {
            type: "DIRECT",
            participants: {
              connect: [{ id: user.id }, { id: recipientUserId }],
            },
          },
        });
      }

      return existing;
    }),
  messages: protectedProcedure
    .input(
      z.object({
        conversationId: z.string(),
        cursor: z.string().nullable(),
        limit: z.number().min(1).max(100).default(20),
      }),
    )
    .query(
      async ({
        input: { conversationId, cursor, limit },
        ctx: { user, prisma },
      }) => {
        const isParticipant = await prisma.conversation.findUnique({
          where: {
            id: conversationId,
            participants: { some: { id: user.id } },
          },
        });
        if (!isParticipant) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "You are not a participant of this conversation.",
          });
        }

        const messages = await prisma.message.findMany({
          where: {
            conversationId,
            conversation: {
              participants: {
                some: { id: user.id },
              },
            },
          },
          include: {
            author: {
              select: {
                profile: {
                  select: {
                    nickname: true,
                    avatar: { select: { s3Key: true } },
                  },
                },
              },
            },
          },
          orderBy: { createdAt: "desc" },
          ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
          take: limit,
        });

        const avatarCache = new Map<string, string>();
        const messagesData = await Promise.all(
          messages.map(
            async ({
              author: { profile },
              channelId,
              conversationId,
              ...rest
            }) => {
              const { nickname, avatar } = profile!;
              const avatarKey = avatar?.s3Key;
              let avatarUrl: string | null = null;

              if (avatarKey) {
                if (avatarCache.has(avatarKey)) {
                  avatarUrl = avatarCache.get(avatarKey)!;
                } else {
                  const url = await getUrl(avatarKey);
                  if (url) {
                    avatarUrl = url;
                    avatarCache.set(avatarKey, url);
                  }
                }
              }

              return { sender: { nickname, avatarUrl }, ...rest };
            },
          ),
        );

        const formattedMessages = {
          data: messagesData,
          nextCursor: messages.length < limit ? null : messages[limit - 1]?.id,
        };

        return formattedMessages;
      },
    ),
  get: protectedProcedure
    .input(z.string())
    .query(async ({ input, ctx: { prisma, user } }) => {
      const conversation = await prisma.conversation.findFirst({
        where: {
          id: input,
          participants: {
            some: { id: user.id },
          },
        },
        include: { participants: { select: { id: true, profile: true } } },
      });
      if (!conversation) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Conversation not found.",
        });
      }
      return conversation;
    }),
});
