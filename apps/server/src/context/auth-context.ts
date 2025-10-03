import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";

const authContext: FastifyPluginAsync = async (fastify) => {
  fastify.addHook("preHandler", async (request, reply) => {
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
        return reply.status(401).send({ message: "Unauthorized" });
      }
    } else {
      return reply.status(401).send({ message: "Unauthorized" });
    }
  });
};

export default fp(authContext);
