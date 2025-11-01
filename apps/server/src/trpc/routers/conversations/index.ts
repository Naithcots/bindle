import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "../../index.ts";
import { messageOutput } from "../../shared/output/message-output.ts";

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
    .output(
      z.object({
        nextCursor: z.string().nullable(),
        data: z.array(messageOutput),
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
            attachments: true,
            author: {
              select: {
                profile: {
                  select: {
                    nickname: true,
                    avatar: { select: { url: true } },
                  },
                },
              },
            },
          },
          orderBy: { createdAt: "desc" },
          ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
          take: limit,
        });

        const messagesData = messages.map((message) => ({
          ...message,
          sender: {
            nickname: message.author.profile.nickname,
            avatarUrl: message.author.profile.avatar?.url || null,
          },
          createdAt: message.createdAt.toISOString(),
          updatedAt: message.updatedAt.toISOString(),
        }));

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
