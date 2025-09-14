import fastifyJwt from "@fastify/jwt";
import ws from "@fastify/websocket";
import {
  fastifyTRPCPlugin,
  type FastifyTRPCPluginOptions,
} from "@trpc/server/adapters/fastify";
import fastify from "fastify";
import prisma from "./lib/prisma";
import { appRouter, type AppRouter } from "./router";
import { createContext } from "./trpc";

const server = fastify({ logger: true });

server.register(fastifyTRPCPlugin, {
  prefix: "/trpc",
  useWSS: true,
  trpcOptions: {
    router: appRouter,
    createContext,
  },
} satisfies FastifyTRPCPluginOptions<AppRouter>);

server.register(ws);
server.register(fastifyJwt, {
  secret: process.env.JWT_SECRET!,
});

(async () => {
  try {
    await server.listen({ port: 8080 });
  } catch (error) {
    server.log.error(error);
    prisma.$disconnect();
    process.exit(1);
  }
})();
