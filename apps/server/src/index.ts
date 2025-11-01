import cors from "@fastify/cors";
import fastifyJwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import swagger from "@fastify/swagger";
import swaggerUI from "@fastify/swagger-ui";
import ws from "@fastify/websocket";
import { prisma } from "@repo/db";
import {
  type FastifyTRPCPluginOptions,
  fastifyTRPCPlugin,
} from "@trpc/server/adapters/fastify";
import fastify from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
} from "fastify-type-provider-zod";
import { getConfig } from "./lib/configuration.ts";
import wsPlugin from "./plugins/ws.ts";
import { authRouter } from "./routes/auth.ts";
import { messagesRouter } from "./routes/messages.ts";
import { uploadsRouter } from "./routes/uploads.ts";
import { createContext } from "./trpc/context.ts";
import { type AppRouter, appRouter } from "./trpc/routers/index.ts";

const server = fastify({ logger: true });
const config = getConfig();

server.register(cors, {
  origin: true,
  allowedHeaders: ["Authorization", "Content-Type"],
  methods: ["GET", "PUT", "POST", "DELETE", "OPTIONS"],
});
server.register(fastifyJwt, {
  secret: config.JWT_SECRET,
});

server.register(ws);

server.register(multipart, {
  attachFieldsToBody: "keyValues",
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
});

server.register(fastifyTRPCPlugin, {
  prefix: "/trpc",
  trpcOptions: {
    router: appRouter,
    createContext,
    onError({ path, error }) {
      console.error(`Error in tRPC handler on path '${path}':`, error);
    },
  },
} satisfies FastifyTRPCPluginOptions<AppRouter>);

server.withTypeProvider<ZodTypeProvider>();
server.setValidatorCompiler(validatorCompiler);
server.setSerializerCompiler(serializerCompiler);

server.register(swagger, {
  openapi: {
    openapi: "3.0.0",
    info: {
      title: "Bindle API",
      version: "1.0.0",
    },
  },
  transform: jsonSchemaTransform,
});

server.register(swaggerUI, {
  routePrefix: "/docs",
});
server.get("/docs-json", (req, reply) => {
  const docs = req.server.swagger();
  return reply.send(docs);
});

server.register(wsPlugin);
server.register(authRouter, { prefix: "/auth" });
server.register(uploadsRouter, { prefix: "/uploads" });
server.register(messagesRouter, { prefix: "/messages" });

(async () => {
  try {
    await server.listen({ port: config.PORT });
  } catch (error) {
    server.log.error(error);
    prisma.$disconnect();
    process.exit(1);
  }
})();
