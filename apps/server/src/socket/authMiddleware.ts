import { prisma } from "@repo/db";
import { getSocketAuthToken } from "../lib/utils.ts";
import type { FastifyPluginAsync } from "fastify";

const authMiddleware: FastifyPluginAsync = async (fastify) => {
  fastify.io.use(async (socket, next) => {
    const token = getSocketAuthToken(socket);

    if (!token) {
      return next(new Error("Authentication error: No token provided"));
    }

    const payload = fastify.jwt.verify<{ id: string }>(token);

    const foundUser = await prisma.user.findUnique({
      select: {
        id: true,
      },
      where: {
        id: payload.id,
      },
    });

    if (!foundUser) {
      fastify.log.warn(
        `Socket authentication failed: User with ID ${payload.id} not found.`,
      );
      return next(new Error("Authentication error: User not found"));
    }

    fastify.log.info(`Socket authenticated: User ID ${foundUser.id}`);
    socket.data.user = foundUser;

    next();
  });
};

export default authMiddleware;
