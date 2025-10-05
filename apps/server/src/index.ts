import cors from "@fastify/cors";
import fastifyJwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import ws from "@fastify/websocket";
import { prisma } from "@repo/db";
import {
  fastifyTRPCPlugin,
  type FastifyTRPCPluginOptions,
} from "@trpc/server/adapters/fastify";
import fastify from "fastify";
import wsPlugin from "./plugins/ws.ts";
import { appRouter, type AppRouter } from "./router.ts";
import { authRoutes } from "./routers/auth/auth.ts";
import { uploadsRoutes } from "./routers/uploads.ts";
import { createContext } from "./trpc.ts";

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
