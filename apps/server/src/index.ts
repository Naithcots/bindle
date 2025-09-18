import cors from "@fastify/cors";
import fastifyJwt from "@fastify/jwt";
import ws, { type WebSocket } from "@fastify/websocket";
import {
  fastifyTRPCPlugin,
  type FastifyTRPCPluginOptions,
} from "@trpc/server/adapters/fastify";
import fastify from "fastify";
import prisma from "./lib/prisma";
import { appRouter, type AppRouter } from "./router";
import { createContext } from "./trpc";

class ChannelManager {
  private channels: Map<string, Set<WebSocket>> = new Map();

  subscribe(channelId: string, socket: WebSocket) {
    if (!this.channels.has(channelId)) {
      this.channels.set(channelId, new Set());
    }
    this.channels.get(channelId)?.add(socket);
  }

  unsubscribe(channelId: string, socket: WebSocket) {
    this.channels.get(channelId)?.delete(socket);
  }

  broadcast(channelId: string, message: any) {
    this.channels.get(channelId)?.forEach((socket) => {
      socket.send(JSON.stringify(message));
    });
  }
}
const channelManager = new ChannelManager();

const server = fastify({ maxParamLength: 5000, logger: true });

await server.register(cors);
await server.register(fastifyJwt, {
  secret: process.env.JWT_SECRET!,
});
await server.register(ws);

server.get("/", { websocket: true }, (socket, req) => {
  let user: { id: string } | undefined = undefined;

  socket.on("open", () => {
    server.log.info("WebSocket connection opened");
  });

  socket.on("close", () => {
    server.log.info("WebSocket connection closed");
  });

  socket.on("error", (err) => {
    server.log.info(`WebSocket error: ${err.message}`);
  });

  socket.on("message", async (rawData) => {
    let data: { type: string; payload: any };
    try {
      data = JSON.parse(rawData.toString());
    } catch (err) {
      socket.send(
        JSON.stringify({ type: "error", payload: "Invalid JSON format" }),
      );
      return;
    }

    server.log.info(`Received message: ${rawData}`);

    switch (data.type) {
      case "joinChannel": {
        const { channelId, token } = data.payload;
        try {
          const { id } = req.server.jwt.verify<{ id: string }>(token);
          user = { id };
        } catch {
          socket.send(
            JSON.stringify({ type: "error", payload: "Invalid token" }),
          );
          socket.close();
          return;
        }
        channelManager.subscribe(channelId, socket);
        return;
      }
      case "leaveChannel": {
        const { channelId } = data.payload;
        channelManager.unsubscribe(channelId, socket);
        return;
      }
      case "sendMessageToChannel": {
        if (!user) {
          socket.send(
            JSON.stringify({ type: "error", payload: "Not authenticated" }),
          );
          socket.close();
          return;
        }
        const { channelId, message } = data.payload;
        // await prisma.message.create({
        //   data: {
        //     content: message,
        //     author: { connect: { id: user.id! } },
        //     channel: { connect: { id: channelId } },
        //   },
        // });
        channelManager.broadcast(channelId, message);
        return;
      }
      default: {
        socket.send(
          JSON.stringify({ type: "error", payload: "Unknown message type" }),
        );
        return;
      }
    }
  });
});

server.register(fastifyTRPCPlugin, {
  prefix: "/trpc",
  trpcOptions: {
    router: appRouter,
    createContext,
  },
} satisfies FastifyTRPCPluginOptions<AppRouter>);

(async () => {
  try {
    await server.listen({ port: 8080 });
  } catch (error) {
    server.log.error(error);
    prisma.$disconnect();
    process.exit(1);
  }
})();
