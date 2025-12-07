import { S3Client } from "@aws-sdk/client-s3";
import fp from "fastify-plugin";
import type { FastifyPluginAsync } from "fastify";

declare module "fastify" {
  interface FastifyInstance {
    s3Client: S3Client;
  }
}

const providersPlugin: FastifyPluginAsync = async (fastify) => {
  const s3Client = new S3Client({
    region: fastify.config.AWS_S3_REGION,
    credentials: {
      accessKeyId: fastify.config.AWS_ACCESS_KEY_ID,
      secretAccessKey: fastify.config.AWS_SECRET_ACCESS_KEY,
    },
    ...(fastify.config.AWS_S3_ENDPOINT
      ? { endpoint: fastify.config.AWS_S3_ENDPOINT }
      : {}),
  });
  fastify.decorate("s3Client", s3Client);
};

export default fp(providersPlugin, { name: "providers" });
