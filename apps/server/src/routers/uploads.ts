import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import type { MultipartFile } from "@fastify/multipart";
import type { FastifyPluginAsync } from "fastify";
import { v7 } from "uuid";
import authContext from "../context/auth-context";
import prisma from "../lib/prisma";
import { getUrl, s3 } from "../lib/s3";

export const uploadsRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.register(authContext);

  fastify.post<{
    Reply: {
      201: { url: string };
      400: { error: string };
      500: { error: string };
    };
  }>("/", async (req, reply) => {
    let file: MultipartFile | undefined;
    try {
      file = await req.file({ limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB limit
    } catch {
      return reply.status(400).send({ error: "File size exceeds limit" });
    }

    if (!file) {
      return reply.status(400).send({ error: "No file uploaded" });
    }

    const data = await file.toBuffer();

    const key = `uploads/${v7()}`;

    try {
      await s3.send(
        new PutObjectCommand({
          Bucket: process.env.AWS_S3_BUCKET!,
          Key: key,
          Body: data,
          ContentType: file.mimetype,
        }),
      );
    } catch (error) {
      req.log.error(`Upload to S3 failed: ${error}`);
      return reply.status(500).send({ error: "Upload failed" });
    }

    try {
      const url = await getUrl(key);
      if (!url) throw new Error("Failed to get object URL");

      await prisma.file.create({
        data: {
          s3Key: key,
          originalName: file.filename,
          mimeType: file.mimetype,
          size: data.byteLength,
          uploaderId: req.user.id,
        },
      });

      return reply.status(201).send({ url });
    } catch (error) {
      req.log.error(`Database file creation failed: ${error}`);
      await s3.send(
        new DeleteObjectCommand({
          Bucket: process.env.S3_BUCKET_NAME!,
          Key: key,
        }),
      );
      return reply.status(500).send({ error: "Upload failed" });
    }
  });
};
