import z from "zod";
import { ErrorReply } from "../lib/shared/schemas.ts";
import { getS3PutSignedUrl } from "../lib/utils.ts";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

export const uploadsRouter: FastifyPluginAsyncZod = async (fastify) => {
  fastify.get(
    "/",
    {
      schema: {
        querystring: z.object({
          fileName: z.string().min(1),
          contentType: z.string().min(1),
        }),
        response: {
          200: z.object({
            url: z.url(),
            publicUrl: z.url(),
            key: z.string(),
          }),
          500: ErrorReply,
        },
      },
    },
    async (request, reply) => {
      const { fileName, contentType } = request.query;

      try {
        const { key, publicUrl, url } = await getS3PutSignedUrl(
          fastify.config.AWS_S3_BUCKET_NAME,
          fileName,
          contentType,
          fastify.config.AWS_S3_PUBLIC_BASE_URL,
          fastify.s3Client,
          300,
        );

        return reply.status(200).send({ url, publicUrl, key });
      } catch {
        request.log.error(`Failed to generate signed URL.`);
        return reply.status(500).send({
          error: "S3 signed URL generation failed",
          message: "Unable to generate signed URL for S3 upload.",
          statusCode: 500,
        });
      }
    },
  );
};
