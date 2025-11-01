import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "../../index.ts";
import { userOutput } from "../../shared/output/user-output.ts";

export const serversRouter = router({
  list: protectedProcedure
    .input(z.object({ joined: z.boolean().optional() }))
    .query(async ({ input: { joined }, ctx: { user, prisma } }) => {
      const servers = await prisma.server.findMany({
        where: {
          ...(joined !== undefined && {
            members: joined
              ? { some: { id: user.id } }
              : { none: { id: user.id } },
          }),
        },
      });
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
  memberList: protectedProcedure
    .input(z.object({ serverId: z.string() }))
    .output(z.array(userOutput))
    .query(async ({ input, ctx: { user, prisma } }) => {
      const server = await prisma.server.findUnique({
        where: { id: input.serverId, members: { some: { id: user.id } } },
        select: {
          members: {
            include: {
              _count: { select: { memberOf: true } },
              profile: { include: { avatar: true } },
            },
          },
        },
      });
      if (!server) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "You are not a member of this server.",
        });
      }

      return server.members.map((member) => ({
        ...member,
        nickname: member.profile.nickname,
        avatarUrl: member.profile.avatar?.url || null,
        serverCount: member._count.memberOf,
      }));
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
  join: protectedProcedure
    .input(z.string())
    .mutation(async ({ input, ctx: { user, prisma } }) => {
      const server = await prisma.server.update({
        where: { id: input },
        data: {
          members: {
            connect: { id: user.id },
          },
        },
      });

      if (!server) throw new TRPCError({ code: "NOT_FOUND" });
      return {
        success: true,
      };
    }),
  leave: protectedProcedure
    .input(z.string())
    .mutation(async ({ input, ctx: { user, prisma } }) => {
      const server = await prisma.server.update({
        where: { id: input },
        data: {
          members: {
            disconnect: { id: user.id },
          },
        },
      });

      if (!server) throw new TRPCError({ code: "NOT_FOUND" });
      return {
        success: true,
      };
    }),
  delete: protectedProcedure
    .input(z.string())
    .mutation(async ({ input, ctx: { user, prisma } }) => {
      const server = await prisma.server.delete({
        where: { id: input, ownerId: user.id },
      });

      if (!server) throw new TRPCError({ code: "NOT_FOUND" });
      return {
        success: true,
      };
    }),
});
