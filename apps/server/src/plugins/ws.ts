import ws, { type WebSocket } from "@fastify/websocket";
import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";
import { z } from "zod";
import prisma from "../lib/prisma";

const socketMessageSchemaIn = z.object({
  type: z.enum([
    "joinChannel",
    "leaveChannel",
    "sendMessageToChannel",
  ] as const),
  payload: z.any(),
});
type SocketMessageIn = z.infer<typeof socketMessageSchemaIn>;

const websocketPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(ws);

  fastify.get("/", { websocket: true }, (socket, req) => {
    let user: { id: string } | undefined = undefined;

    socket.on("open", () => {
      fastify.log.info("WebSocket connection opened");
    });

    socket.on("close", () => {
      fastify.log.info("WebSocket connection closed");
      channelManager.unsubscribeAll(socket);
    });

    socket.on("error", (err) => {
      fastify.log.info(`WebSocket error: ${err.message}`);
    });

    socket.on("message", async (rawData) => {
      let data: SocketMessageIn;
      try {
        data = socketMessageSchemaIn.parse(JSON.parse(rawData.toString()));
      } catch (err) {
        socket.send(
          JSON.stringify({ type: "error", payload: "Invalid JSON format" }),
        );
        socket.close();
        return;
      }

      fastify.log.info(`Received message: ${data}`);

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
          const { channelId, content, tempId } = data.payload;
          const dbMessage = await prisma.message.create({
            data: {
              content,
              author: { connect: { id: user.id } },
              channel: { connect: { id: channelId } },
            },
          });
          channelManager.broadcast(channelId, {
            tempId,
            content,
            id: dbMessage.id,
            authorId: user.id,
          });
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
};

export default fp(websocketPlugin);

class ChannelManager {
  private channels: Map<string, Set<WebSocket>> = new Map();

  subscribe(channelId: string, socket: WebSocket) {
    if (!this.channels.has(channelId)) {
      this.channels.set(channelId, new Set());
    }
    if (!this.channels.get(channelId)?.has(socket)) {
      this.channels.get(channelId)?.add(socket);
      console.log(
        `Subscribed to channel ${channelId}. Total subscribers: ${this.channels.get(channelId)?.size}`,
      );
    }
  }

  unsubscribe(channelId: string, socket: WebSocket) {
    this.channels.get(channelId)?.delete(socket);
    if (this.channels.get(channelId)?.size === 0) {
      this.channels.delete(channelId);
    }
    console.log(
      `Unsubscribed from channel ${channelId}. Total subscribers: ${this.channels.get(channelId)?.size}`,
    );
  }

  unsubscribeAll(socket: WebSocket) {
    this.channels.forEach((sockets, channelId) => {
      if (sockets.has(socket)) {
        this.unsubscribe(channelId, socket);
      }
      if (sockets.size === 0) {
        this.channels.delete(channelId);
      }
    });
    console.log("Unsubscribed from all channels.");
  }

  broadcast(
    channelId: string,
    message: { tempId: string; content: string; id: string; authorId: string },
  ) {
    const payload = {
      type: "newMessage",
      payload: message,
    };
    this.channels.get(channelId)?.forEach((socket) => {
      socket.send(JSON.stringify(payload));
    });
    console.log(
      `Broadcasted message to channel ${channelId}, ${this.channels.get(channelId)?.size} subscribers.`,
    );
  }
}
const channelManager = new ChannelManager();
