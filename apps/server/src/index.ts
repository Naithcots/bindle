import ws from "@fastify/websocket";
import {
  fastifyTRPCPlugin,
  type FastifyTRPCPluginOptions,
} from "@trpc/server/adapters/fastify";
import fastify from "fastify";
import { appRouter, type AppRouter } from "./router";

const server = fastify({ logger: true });

server.register(fastifyTRPCPlugin, {
  prefix: "/trpc",
  useWSS: true,
  trpcOptions: {
    router: appRouter,
  },
} satisfies FastifyTRPCPluginOptions<AppRouter>);

server.register(ws);

(async () => {
  try {
    await server.listen({ port: 8080 });
  } catch (error) {
    server.log.error(error);
    process.exit(1);
  }
})();
