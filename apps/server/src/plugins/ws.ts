import ws from "@fastify/websocket";
import {
  type ClientToServerMessage,
  type ServerToClientMessage,
} from "@repo/types/ws";
import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";
import { z } from "zod";
import channelManager from "../lib/channelManager";
import prisma from "../lib/prisma";

const clientToServerMessageSchema: z.ZodType<ClientToServerMessage> =
  z.discriminatedUnion("type", [
    z.object({
      type: z.literal("channel:join"),
      payload: z.object({
        channelId: z.string(),
        token: z.string(),
      }),
    }),
    z.object({
      type: z.literal("channel:leave"),
      payload: z.object({
        channelId: z.string(),
      }),
    }),
    z.object({
      type: z.literal("channel:message:send"),
      payload: z.object({
        channelId: z.string(),
        content: z.string(),
        tempId: z.string(),
      }),
    }),
  ]);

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
      const { success, data, error } = clientToServerMessageSchema.safeParse(
        JSON.parse(rawData.toString()),
      );

      if (!success) {
        fastify.log.error(`Message parse error: ${error.message}`);
        socket.close();
        return;
      }

      fastify.log.info(`Message received: ${JSON.stringify(data)}`);

      switch (data.type) {
        case "channel:join": {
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
        case "channel:leave": {
          const { channelId } = data.payload;
          channelManager.unsubscribe(channelId, socket);
          return;
        }
        case "channel:message:send": {
          if (!user) {
            socket.send(
              JSON.stringify({ type: "error", payload: "Not authenticated" }),
            );
            socket.close();
            return;
          }
          const { channelId, content, tempId } = data.payload;
          const { author, createdAt, updatedAt, ...rest } =
            await prisma.message.create({
              data: {
                content,
                author: { connect: { id: user.id } },
                channel: { connect: { id: channelId } },
              },
              include: { author: { select: { profile: true } } },
            });
          const message: ServerToClientMessage = {
            type: "channel:message:new",
            payload: {
              tempId,
              data: {
                sender: author.profile!,
                createdAt: createdAt.toISOString(),
                updatedAt: updatedAt.toISOString(),
                ...rest,
              },
            },
          };
          channelManager.broadcast(channelId, message.payload);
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
