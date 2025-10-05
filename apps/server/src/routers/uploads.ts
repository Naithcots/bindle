import type { MultipartFile } from "@fastify/multipart";
import { prisma } from "@repo/db";
import type { FastifyPluginAsync } from "fastify";
import authContext from "../context/auth-context.ts";
import { uploadFile } from "../lib/storage.ts";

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

    let url: string;
    try {
      const response = await uploadFile(data, file.mimetype, file.filename);
      url = response.url;
    } catch (err) {
      req.log.error(`Upload to storage failed: ${err}`);
      return reply.status(500).send({ error: "File upload failed" });
    }

    await prisma.file.create({
      data: {
        url,
        mimeType: file.mimetype,
        size: data.byteLength,
        uploaderId: req.user.id,
      },
    });

    return reply.status(201).send({ url });
  });
};
