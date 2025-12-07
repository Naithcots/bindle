import fp from "fastify-plugin";
import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import type { ErrorReply } from "../lib/shared/schemas.ts";

declare module "fastify" {
  interface FastifyInstance {
    authOptional(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    authRequired(request: FastifyRequest, reply: FastifyReply): Promise<void>;
  }
  interface FastifyRequest {
    user: { id: string };
  }
  interface FastifyContextConfig {
    public?: boolean;
  }
}

interface Options {
  globalWhitelist?: string[];
}

const authPlugin: FastifyPluginAsync<Options> = async (fastify, _opts) => {
  fastify.addHook("preHandler", async (request, reply) => {
    const { globalWhitelist = [] } = _opts;

    const isPublic =
      request.routeOptions.config.public ??
      globalWhitelist.some((path) =>
        request.routeOptions.url?.startsWith(path),
      );

    const authHeader = request.headers.authorization;

    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      try {
        const verifiedUser = request.server.jwt.verify<{ id: string }>(token);
        request.user = verifiedUser;
        fastify.log.info(`Authenticated user: ${verifiedUser.id}`);
        return;
      } catch {}
    }

    if (!isPublic) {
      request.log.warn("Unauthorized");
      return reply.status(401).send({
        error: "Unauthorized",
        message: "Unauthorized",
        statusCode: 401,
      } satisfies ErrorReply);
    }
  });
};

export default fp(authPlugin);
