import { TRPCError } from "@trpc/server";
import { z } from "zod";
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
    .input(z.object({ channelId: z.string() }))
    .query(async ({ input: { channelId }, ctx: { user, prisma } }) => {
      const messages = await prisma.message.findMany({
        where: {
          channelId,
          channel: { server: { members: { some: { id: user.id } } } },
        },
        include: { author: { select: { profile: true } } },
        orderBy: { createdAt: "asc" },
      });
      if (!messages) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "You are not a member of this server.",
        });
      }

      const formattedMessages = messages.map(
        ({ author: { profile }, ...rest }) => {
          return { sender: profile, ...rest };
        },
      );

      return formattedMessages;
    }),
  // createMessage: protectedProcedure
  //   .input(z.object({ channelId: z.string(), content: z.string().min(1) }))
  //   .mutation(
  //     async ({ input: { channelId, content }, ctx: { user, prisma } }) => {
  //       const channel = await prisma.channel.findUnique({
  //         where: {
  //           id: channelId,
  //           server: { members: { some: { id: user.id } } },
  //         },
  //       });
  //       if (!channel) {
  //         throw new TRPCError({
  //           code: "UNAUTHORIZED",
  //           message: "You are not a member of this server.",
  //         });
  //       }
  //       const message = await prisma.message.create({
  //         data: {
  //           content,
  //           channel: { connect: { id: channelId } },
  //           author: { connect: { id: user.id } },
  //         },
  //       });
  //       return message;
  //     },
  //   ),
});
