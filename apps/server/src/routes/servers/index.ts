import z from "zod";
import { Server } from "./schemas/server.ts";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

export const serversRouter: FastifyPluginAsyncZod = async (fastify) => {
  fastify.get(
    "/",
    {
      config: {
        public: true,
      },
      schema: {
        querystring: z.object({
          joined: z.boolean().optional(),
        }),
        response: {
          200: z.array(Server),
        },
      },
    },
    async (request, reply) => {
      const { prisma } = fastify;
      const {
        user,
        query: { joined },
      } = request;

      const servers = await prisma.server.findMany({
        where: {
          ...(joined !== undefined && {
            members: joined
              ? { some: { id: user.id } }
              : { none: { id: user.id } },
          }),
        },
        include: {
          _count: {
            select: { members: true, channels: true },
          },
        },
      });

      const response: Server[] = servers.map((server) => ({
        id: server.id,
        name: server.name,
        description: server.description,
        createdAt: server.createdAt,
        memberCount: server._count.members,
        channelCount: server._count.channels,
      }));

      return reply.status(200).send(response);
    },
  );
};
