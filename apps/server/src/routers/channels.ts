import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getUrl } from "../lib/s3";
import { protectedProcedure, router } from "../trpc";

export const channelsRouter = router({
  get: protectedProcedure
    .input(z.string())
    .query(async ({ input, ctx: { user, prisma } }) => {
      const channel = await prisma.channel.findUnique({
        where: { id: input, server: { members: { some: { id: user.id } } } },
        include: { posts: true, messages: true },
      });
      if (!channel) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "You are not a member of this server.",
        });
      }
      return channel;
    }),
  create: protectedProcedure
    .input(z.object({ name: z.string().min(3), serverId: z.string() }))
    .mutation(async ({ input: { name, serverId }, ctx: { user, prisma } }) => {
      const server = await prisma.server.findUnique({
        where: { id: serverId, members: { some: { id: user.id } } },
      });
      if (!server) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "You are not a member of this server.",
        });
      }
      const channel = await prisma.channel.create({
        data: {
          name,
          server: {
            connect: { id: serverId },
          },
        },
      });
      return channel;
    }),
  messages: protectedProcedure
    .input(
      z.object({
        channelId: z.string(),
        cursor: z.string().nullable(),
        limit: z.number().min(1).max(100).default(20),
      }),
    )
    .query(
      async ({
        input: { channelId, cursor, limit },
        ctx: { user, prisma },
      }) => {
        const membership = await prisma.server.findFirst({
          where: { members: { some: { id: user.id } } },
        });

        if (!membership) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "You are not a member of this server.",
          });
        }

        const messages = await prisma.message.findMany({
          where: {
            channelId,
            channel: { server: { members: { some: { id: user.id } } } },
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
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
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
  update: protectedProcedure
    .input(
      z.object({
        channelId: z.string(),
        serverId: z.string(),
        name: z.string().min(2).max(32),
      }),
    )
    .mutation(
      async ({
        input: { channelId, serverId, name },
        ctx: { user, prisma },
      }) => {
        let channel;
        try {
          channel = await prisma.channel.update({
            where: {
              id: channelId,
              server: { id: serverId, ownerId: user.id },
            },
            data: { name },
          });
        } catch {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Unable to update channel.",
          });
        }
        return channel;
      },
    ),
  remove: protectedProcedure
    .input(z.object({ channelId: z.string(), serverId: z.string() }))
    .mutation(async ({ input, ctx: { user, prisma } }) => {
      const server = await prisma.server.findUnique({
        where: { id: input.serverId, ownerId: user.id },
        select: { _count: { select: { channels: true } } },
      });

      if (!server) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "You are not the owner of this server.",
        });
      }

      if (server._count.channels === 1) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message:
            "Unable to delete the last channel. Delete the server instead.",
        });
      }

      try {
        await prisma.channel.delete({
          where: { id: input.channelId, serverId: input.serverId },
        });
      } catch {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Channel not found.",
        });
      }

      return { success: true };
    }),
});
