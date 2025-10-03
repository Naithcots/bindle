import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";

const authContext: FastifyPluginAsync = async (fastify) => {
  fastify.addHook("preHandler", async (request) => {
    const authHeader = request.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      try {
        const verifiedUser = request.server.jwt.verify<{ id: string }>(
          token ?? "",
        );
        request.user = verifiedUser;
      } catch (err) {
        request.log.info(err);
      }
    }
  });
};

export default fp(authContext);
