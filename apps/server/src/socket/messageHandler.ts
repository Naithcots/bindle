import type { SocketHandler } from "../plugins/socket-io.ts";

const messageHandler: SocketHandler<void> = (fastify, socket) => {};

export default messageHandler;
