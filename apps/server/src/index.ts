import cors from "@fastify/cors";
import fastifyJwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import ws from "@fastify/websocket";
import {
  fastifyTRPCPlugin,
  type FastifyTRPCPluginOptions,
} from "@trpc/server/adapters/fastify";
import fastify from "fastify";
import prisma from "./lib/prisma";
import wsPlugin from "./plugins/ws";
import { appRouter, type AppRouter } from "./router";
import { authRoutes } from "./routers/auth/auth";
import { uploadsRoutes } from "./routers/uploads";
import { createContext } from "./trpc";

const server = fastify({ logger: true });

server.register(cors, {
  methods: ["GET", "PUT", "POST", "DELETE", "OPTIONS"],
});
server.register(fastifyJwt, {
  secret: process.env.JWT_SECRET!,
});
server.register(multipart);
server.register(ws);

server.register(fastifyTRPCPlugin, {
  prefix: "/trpc",
  trpcOptions: {
    router: appRouter,
    createContext,
  },
} satisfies FastifyTRPCPluginOptions<AppRouter>);

server.register(authRoutes, { prefix: "/auth" });
server.register(uploadsRoutes, { prefix: "/uploads" });

server.register(wsPlugin);

(async () => {
  try {
    await server.listen({ port: 8080 });
  } catch (error) {
    server.log.error(error);
    prisma.$disconnect();
    process.exit(1);
  }
})();
