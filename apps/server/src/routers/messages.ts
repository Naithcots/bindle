import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { broadcast } from "../lib/roomManager";
import { getUrl } from "../lib/s3";
import { protectedProcedure, router } from "../trpc";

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
          case "channel":
            const channel = await prisma.channel.findUnique({
              where: {
                id: meta.id,
                server: { members: { some: { id: user.id } } },
              },
            });
            if (!channel) throw new TRPCError({ code: "NOT_FOUND" });
            break;
          case "conversation":
            const conversation = await prisma.conversation.findUnique({
              where: { id: meta.id, participants: { some: { id: user.id } } },
            });
            if (!conversation) throw new TRPCError({ code: "NOT_FOUND" });
            break;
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
            content,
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
                    avatar: { select: { s3Key: true } },
                  },
                },
              },
            },
          },
        });

        let avatarUrl: string | null = null;
        const avatarKey = profile?.avatar?.s3Key;
        if (avatarKey) {
          avatarUrl = await getUrl(avatarKey);
        }

        broadcast({
          message: {
            type: "room:new-message",
            payload: {
              data: {
                ...message,
                createdAt: createdAt.toISOString(),
                updatedAt: updatedAt.toISOString(),
                sender: { nickname: profile!.nickname, avatarUrl },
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
                select: { nickname: true, avatar: { select: { s3Key: true } } },
              },
            },
          },
        },
      });

      let avatarUrl: string | null = null;
      const avatarKey = profile?.avatar?.s3Key;
      if (avatarKey) {
        avatarUrl = await getUrl(avatarKey);
      }

      broadcast({
        room: {
          id: (message.channelId || message.conversationId)!,
          type: message.channelId ? "channel" : "conversation",
        },
        message: {
          type: "room:update-message",
          payload: {
            tempId: "",
            data: {
              ...message,
              sender: { nickname: profile!.nickname, avatarUrl },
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
                select: { nickname: true, avatar: { select: { s3Key: true } } },
              },
            },
          },
        },
      });

      let avatarUrl: string | null = null;
      const avatarKey = profile?.avatar?.s3Key;
      if (avatarKey) {
        avatarUrl = await getUrl(avatarKey);
      }

      broadcast({
        room: {
          id: (message.channelId || message.conversationId)!,
          type: message.channelId ? "channel" : "conversation",
        },
        message: {
          type: "room:delete-message",
          payload: {
            tempId: "",
            data: {
              ...message,
              sender: { nickname: profile!.nickname, avatarUrl },
              createdAt: createdAt.toISOString(),
              updatedAt: updatedAt.toISOString(),
            },
          },
        },
      });
      return { success: true };
    }),
});
