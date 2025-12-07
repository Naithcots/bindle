import cors from "@fastify/cors";
import fastifyJwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import swagger from "@fastify/swagger";
import swaggerUI from "@fastify/swagger-ui";
import fastify from "fastify";
import {
  jsonSchemaTransform,
  jsonSchemaTransformObject,
  serializerCompiler,
  validatorCompiler,
} from "fastify-type-provider-zod";
import errorHandler from "./lib/errorHandler.ts";
import authPlugin from "./plugins/auth.ts";
import configurationPlugin from "./plugins/configuration.ts";
import prismaPlugin from "./plugins/prisma.ts";
import socketIOPlugin from "./plugins/socket-io.ts";
import { authRouter } from "./routes/auth/index.ts";
import { serversRouter } from "./routes/servers/index.ts";
import { uploadsRouter } from "./routes/uploads.ts";
import socketAuthMiddleware from "./socket/authMiddleware.ts";
import messageHandler from "./socket/messageHandler.ts";
import type { ZodTypeProvider } from "fastify-type-provider-zod";

const server = fastify({ logger: true });

await server.register(configurationPlugin);
await server.register(prismaPlugin);

server.register(cors, {
  origin: server.config.CORS_ORIGIN,
  allowedHeaders: ["Authorization", "Content-Type"],
  methods: ["GET", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
});

server.register(fastifyJwt, {
  secret: server.config.JWT_SECRET,
});

server.register(socketIOPlugin, {
  cors: {
    origin: server.config.CORS_ORIGIN,
  },
});

server.register(multipart, {
  attachFieldsToBody: true,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
});

server.withTypeProvider<ZodTypeProvider>();
server.setValidatorCompiler(validatorCompiler);
server.setSerializerCompiler(serializerCompiler);
server.setErrorHandler(errorHandler);

server.register(swagger, {
  openapi: {
    openapi: "3.0.0",
    info: {
      title: "Bindle API",
      version: "1.0.0",
    },
  },
  transform: jsonSchemaTransform,
  transformObject: jsonSchemaTransformObject,
});

if (server.config.NODE_ENV === "development") {
  server.register(swaggerUI, {
    routePrefix: "/docs",
  });
}

server.register(authPlugin, { globalWhitelist: ["/docs"] });

server.register(authRouter, { prefix: "/auth" });
server.register(serversRouter, { prefix: "/servers" });
server.register(uploadsRouter, { prefix: "/uploads" });

(async () => {
  try {
    await server.listen({ host: server.config.HOST, port: server.config.PORT });
    await server.ready();

    socketAuthMiddleware(server, {});

    server.io.on("connection", (socket) => {
      console.log(
        `Socket connected: ${socket.id} ${JSON.stringify(socket.data.user)}`,
      );

      socket.on("disconnect", () => {
        console.log(`Socket disconnected: ${socket.id}`);
      });

      messageHandler(server, socket);
    });
  } catch (error) {
    server.log.error(error);
    server.close();
    process.exit(1);
  }
})();
