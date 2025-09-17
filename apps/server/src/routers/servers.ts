import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../trpc";

export const serversRouter = router({
  list: publicProcedure.query(async ({ ctx: { prisma } }) => {
    const servers = await prisma.server.findMany();
    return servers;
  }),
  get: protectedProcedure
    .input(z.string())
    .query(async ({ input, ctx: { user, prisma } }) => {
      const server = await prisma.server.findUnique({
        where: { id: input, members: { some: { id: user.id } } },
        include: { channels: true },
      });
      if (!server) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "You are not a member of this server.",
        });
      }
      return server;
    }),
  channelList: protectedProcedure
    .input(z.object({ serverId: z.string() }))
    .query(async ({ input, ctx: { user, prisma } }) => {
      const channels = await prisma.channel.findMany({
        where: {
          serverId: input.serverId,
          server: { members: { some: { id: user.id } } },
        },
      });
      if (!channels) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "You are not a member of this server.",
        });
      }
      return channels;
    }),
  create: protectedProcedure
    .input(z.string().min(3))
    .mutation(async ({ input, ctx: { user, prisma } }) => {
      const server = await prisma.server.create({
        data: {
          name: input,
          channels: {
            create: {
              name: "General",
            },
          },
          members: {
            connect: {
              id: user.id,
            },
          },
          owner: {
            connect: { id: user.id },
          },
        },
      });
      return server;
    }),
});
