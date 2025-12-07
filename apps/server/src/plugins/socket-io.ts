import fp from "fastify-plugin";
import { Server, type ServerOptions, type Socket } from "socket.io";
import type {
  ClientToServerEvents,
  InterServerEvents,
  ServerToClientEvents,
} from "@repo/types/websockets";
import type { FastifyInstance, FastifyPluginAsync } from "fastify";

type IoServerInstance = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

type IoSocketInstance = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

declare module "fastify" {
  interface FastifyInstance {
    io: IoServerInstance;
  }
}

type Options = Partial<ServerOptions>;

interface SocketData {
  user: {
    id: string;
  } | null;
}

export type SocketHandler<T> = (
  server: FastifyInstance,
  socket: IoSocketInstance,
) => T;

const socketIOPlugin: FastifyPluginAsync<Options> = async (fastify, opts) => {
  const io: IoServerInstance = new Server(fastify.server, opts);

  fastify.decorate("io", io);

  fastify.addHook("preClose", (done) => {
    fastify.io.local.disconnectSockets(true);
    done();
  });

  fastify.addHook("onClose", (instance, done) => {
    instance.io.close();
    done();
  });
};

export default fp(socketIOPlugin);
