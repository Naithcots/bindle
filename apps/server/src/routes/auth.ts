import type { MultipartFile } from "@fastify/multipart";
import { prisma } from "@repo/db";
import type { FastifyPluginAsync } from "fastify";
import authContext from "../context/auth-context.ts";
import { uploadFile } from "../lib/storage.ts";

export const authRouter: FastifyPluginAsync = async (fastify) => {
  await fastify.register(authContext);

  fastify.post<{
    Reply: {
      201: { url: string };
      400: { error: string };
      401: { error: string };
      404: { error: string };
      500: { error: string };
    };
  }>("/avatar", async (request, reply) => {
    if (!request.user) {
      return reply.status(401).send({ error: "Unauthorized" });
    }

    let file: MultipartFile | undefined;
    let data: Buffer;
    try {
      file = await request.file({ limits: { fileSize: 5 * 1024 * 1024 } });
      if (!file) {
        return reply.status(400).send({ error: "No file uploaded" });
      }
      data = await file.toBuffer();
    } catch (err: unknown) {
      fastify.log.error(`File upload error: ${err}`);
      return reply.status(400).send({ error: "Invalid file upload" });
    }

    let url: string;
    try {
      const response = await uploadFile(data, file.mimetype, file.filename);
      url = response.url;
    } catch {
      return reply
        .status(500)
        .send({ error: "Failed to upload to the storage" });
    }

    await prisma.user.update({
      where: { id: request.user.id },
      data: {
        profile: {
          update: {
            avatar: {
              create: {
                url,
                mimeType: file.mimetype,
                size: data.byteLength,
                uploader: { connect: { id: request.user.id } },
              },
            },
          },
        },
      },
    });

    return reply.status(201).send({ url });
  });
};
