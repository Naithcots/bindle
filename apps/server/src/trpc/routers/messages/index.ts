import { TRPCError } from "@trpc/server";
import DOMPurify from "dompurify";
import { JSDOM } from "jsdom";
import { z } from "zod";
import { broadcast } from "../../../lib/roomManager.ts";
import { protectedProcedure, router } from "../../index.ts";

const window = new JSDOM("").window;

// @ts-expect-error DOMPurify types do not support passing a window instance
const { sanitize } = DOMPurify(window);

export const messagesRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        meta: z.object({
          id: z.string(),
          type: z.enum(["channel", "conversation"]),
        }),
        tempId: z.string(),
        content: z.string().min(1).max(4096),
      }),
    )
    .mutation(
      async ({ input: { meta, tempId, content }, ctx: { prisma, user } }) => {
        switch (meta.type) {
          case "channel": {
            const channel = await prisma.channel.findUnique({
              where: {
                id: meta.id,
                server: { members: { some: { id: user.id } } },
              },
            });
            if (!channel) throw new TRPCError({ code: "NOT_FOUND" });
            break;
          }
          case "conversation": {
            const conversation = await prisma.conversation.findUnique({
              where: { id: meta.id, participants: { some: { id: user.id } } },
            });
            if (!conversation) throw new TRPCError({ code: "NOT_FOUND" });
            break;
          }
          default:
            throw new TRPCError({ code: "BAD_REQUEST" });
        }

        const {
          author: { profile },
          createdAt,
          updatedAt,
          ...message
        } = await prisma.message.create({
          data: {
            content: sanitize(content),
            authorId: user.id,
            ...(meta.type === "channel"
              ? { channelId: meta.id }
              : { conversationId: meta.id }),
          },
          include: {
            author: {
              include: {
                profile: {
                  select: {
                    nickname: true,
                    avatar: { select: { url: true } },
                  },
                },
              },
            },
          },
        });

        const avatarUrl = profile?.avatar?.url || null;

        broadcast({
          message: {
            type: "room:new-message",
            payload: {
              data: {
                ...message,
                createdAt: createdAt.toISOString(),
                updatedAt: updatedAt.toISOString(),
                sender: { nickname: profile.nickname, avatarUrl },
              },
              tempId,
            },
          },
          room: { id: meta.id, type: meta.type },
        });
        return message;
      },
    ),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        content: z.string().min(1).max(4096),
      }),
    )
    .mutation(async ({ input: { id, content }, ctx: { prisma, user } }) => {
      const {
        author: { profile },
        createdAt,
        updatedAt,
        ...message
      } = await prisma.message.update({
        where: {
          id,
          authorId: user.id,
        },
        data: {
          content,
        },
        include: {
          author: {
            include: {
              profile: {
                select: { nickname: true, avatar: { select: { url: true } } },
              },
            },
          },
        },
      });

      if (!message.channelId && !message.conversationId) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Message is not associated with a channel or conversation.",
        });
      }

      const roomId = message.channelId ?? message.conversationId;
      if (!roomId) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Message is not associated with a channel or conversation.",
        });
      }

      broadcast({
        room: {
          id: roomId,
          type: message.channelId ? "channel" : "conversation",
        },
        message: {
          type: "room:update-message",
          payload: {
            tempId: "",
            data: {
              ...message,
              sender: {
                nickname: profile.nickname,
                avatarUrl: profile?.avatar?.url || null,
              },
              createdAt: createdAt.toISOString(),
              updatedAt: updatedAt.toISOString(),
            },
          },
        },
      });
      return message;
    }),
  delete: protectedProcedure
    .input(z.string())
    .mutation(async ({ input, ctx: { prisma, user } }) => {
      const {
        author: { profile },
        createdAt,
        updatedAt,
        ...message
      } = await prisma.message.delete({
        where: {
          id: input,
          authorId: user.id,
        },
        include: {
          author: {
            include: {
              profile: {
                select: { nickname: true, avatar: { select: { url: true } } },
              },
            },
          },
        },
      });

      const avatarUrl = profile?.avatar?.url || null;
      const roomId = message.channelId ?? message.conversationId;
      if (!roomId) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Message is not associated with a channel or conversation.",
        });
      }

      broadcast({
        room: {
          id: roomId,
          type: message.channelId ? "channel" : "conversation",
        },
        message: {
          type: "room:delete-message",
          payload: {
            tempId: "",
            data: {
              ...message,
              sender: { nickname: profile.nickname, avatarUrl },
              createdAt: createdAt.toISOString(),
              updatedAt: updatedAt.toISOString(),
            },
          },
        },
      });
      return { success: true };
    }),
});
