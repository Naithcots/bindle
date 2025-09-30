import type { ClientToServerMessage } from "@repo/types/ws";
import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";
import type { WebSocket } from "ws";
import { z } from "zod";
import { subscribe, unsubscribe, unsubscribeAll } from "../lib/roomManager";

const schema: z.ZodType<ClientToServerMessage> = z.object({
  type: z.enum(["room:join", "room:leave"]),
  payload: z.object({
    type: z.enum(["channel", "conversation"]),
    id: z.string(),
  }),
});

const websocketPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.get("/", { websocket: true }, (socket: WebSocket, req) => {
    socket.on("open", () => {
      fastify.log.info("WebSocket connection opened");
    });

    socket.on("close", () => {
      fastify.log.info("WebSocket connection closed");
      unsubscribeAll(socket);
    });

    socket.on("error", (err) => {
      fastify.log.info(`WebSocket error: ${err.message}`);
    });

    socket.on("message", async (rawData) => {
      const { success, data, error } = schema.safeParse(
        JSON.parse(rawData.toString()),
      );

      if (!success) {
        fastify.log.error(`Message parse error: ${error.message}`);
        socket.terminate();
        return;
      }

      fastify.log.info(`Message received: ${JSON.stringify(data)}`);

      switch (data.type) {
        case "room:join":
          subscribe({
            socket,
            ...data.payload,
          });
          break;
        case "room:leave":
          unsubscribe({
            socket,
            ...data.payload,
          });
          break;
      }
    });
  });
};

export default fp(websocketPlugin);
