import cors from "@fastify/cors";
import fastifyJwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import ws from "@fastify/websocket";
import { prisma } from "@repo/db";
import {
  type FastifyTRPCPluginOptions,
  fastifyTRPCPlugin,
} from "@trpc/server/adapters/fastify";
import fastify from "fastify";
import { getConfig } from "./lib/configuration.ts";
import wsPlugin from "./plugins/ws.ts";
import { authRouter } from "./routes/auth.ts";
import { uploadsRouter } from "./routes/uploads.ts";
import { createContext } from "./trpc/context.ts";
import { type AppRouter, appRouter } from "./trpc/routers/index.ts";

const server = fastify({ logger: true });
const config = getConfig();

server.register(cors, {
  methods: ["GET", "PUT", "POST", "DELETE", "OPTIONS"],
});
server.register(fastifyJwt, {
  secret: config.JWT_SECRET,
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

server.register(authRouter, { prefix: "/auth" });
server.register(uploadsRouter, { prefix: "/uploads" });

server.register(wsPlugin);

(async () => {
  try {
    await server.listen({ port: config.PORT });
  } catch (error) {
    server.log.error(error);
    prisma.$disconnect();
    process.exit(1);
  }
})();
