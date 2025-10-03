import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import type { MultipartFile } from "@fastify/multipart";
import { TRPCError } from "@trpc/server";
import bcrypt from "bcryptjs";
import type { FastifyPluginAsync } from "fastify";
import { v7 } from "uuid";
import authContext from "../../context/auth-context";
import prisma from "../../lib/prisma";
import { getUrl, s3 } from "../../lib/s3";
import { protectedProcedure, publicProcedure, router } from "../../trpc";
import { signInInput } from "./input/sign-in.input";
import { signUpInput } from "./input/sign-up.input";

export const authRouter = router({
  signUp: publicProcedure
    .input(signUpInput)
    .mutation(async ({ input, ctx: { prisma } }) => {
      const { email, password, nickname } = input;

      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "This email is already registered.",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          profile: {
            create: {
              nickname,
            },
          },
        },
      });

      return { ok: true };
    }),
  signIn: publicProcedure
    .input(signInInput)
    .mutation(async ({ input, ctx: { prisma, req } }) => {
      const { email, password: inputPassword } = input;

      const user = await prisma.user.findUnique({
        where: { email },
        select: {
          profile: true,
          id: true,
          email: true,
          password: true,
          _count: { select: { memberOf: true } },
        },
      });

      if (
        !user ||
        !user.profile ||
        !(await bcrypt.compare(inputPassword, user.password))
      ) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid credentials.",
        });
      }

      const token = req.server.jwt.sign({ id: user.id }, { expiresIn: "7d" });
      const { password, profile, _count, ...rest } = user;
      return {
        user: { ...rest, profile, serverCount: _count.memberOf },
        token,
      };
    }),
  current: protectedProcedure.query(async ({ ctx: { req, prisma, user } }) => {
    const currentUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        profile: { include: { avatar: true } },
        id: true,
        email: true,
        _count: { select: { memberOf: true } },
      },
    });

    if (!currentUser || !currentUser.profile) {
      return null;
    }

    const avatarKey = currentUser.profile.avatar?.s3Key;
    let avatarUrl = null;
    if (avatarKey) avatarUrl = await getUrl(avatarKey);

    const { _count, profile, ...rest } = currentUser;
    return {
      ...rest,
      profile: { ...profile, avatarUrl },
      serverCount: _count.memberOf,
    };
  }),
  servers: protectedProcedure.query(async ({ ctx: { user, prisma } }) => {
    const servers = await prisma.server.findMany({
      where: { members: { some: { id: user.id } } },
    });
    return servers;
  }),
  friends: protectedProcedure.query(async ({ ctx: { prisma, user } }) => {
    const friends = await prisma.profile.findMany({
      where: {
        user: {
          OR: [
            {
              receivedFriendRequests: {
                some: { senderId: user.id, status: "ACCEPTED" },
              },
            },
            {
              sentFriendRequests: {
                some: { recipientId: user.id, status: "ACCEPTED" },
              },
            },
          ],
        },
      },
    });
    return friends;
  }),
  pendingFriendRequests: protectedProcedure.query(
    async ({ ctx: { prisma, user } }) => {
      const [received, sent] = await Promise.all([
        prisma.profile.findMany({
          where: {
            user: {
              sentFriendRequests: {
                some: { recipientId: user.id, status: "PENDING" },
              },
            },
          },
        }),
        prisma.profile.findMany({
          where: {
            user: {
              receivedFriendRequests: {
                some: { senderId: user.id, status: "PENDING" },
              },
            },
          },
        }),
      ]);

      return {
        received,
        sent,
      };
    },
  ),
  conversations: protectedProcedure.query(async ({ ctx: { prisma, user } }) => {
    const conversations = await prisma.conversation.findMany({
      where: {
        participants: {
          some: { id: user.id },
        },
      },
      orderBy: { updatedAt: "desc" },
      include: {
        participants: {
          select: {
            id: true,
            profile: true,
          },
        },
        _count: {
          select: { messages: true, participants: true },
        },
      },
    });

    const direct = conversations.filter((c) => c.type === "DIRECT");
    const group = conversations.filter((c) => c.type === "GROUP");

    return { direct, group };
  }),
});

export const authRoutes: FastifyPluginAsync = async (fastify) => {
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

    const profile = await prisma.profile.findFirst({
      where: { userId: request.user.id },
      select: { avatar: { select: { s3Key: true } } },
    });
    if (!profile) {
      return reply.status(404).send({ error: "Profile not found" });
    }

    const oldAvatarKey = profile.avatar?.s3Key ?? null;
    const newAvatarKey = `avatars/${v7()}`;

    try {
      await s3.send(
        new PutObjectCommand({
          Bucket: process.env.AWS_S3_BUCKET!,
          Key: newAvatarKey,
          Body: data,
          ContentType: file.mimetype,
        }),
      );
    } catch (err: unknown) {
      request.log.error(`File upload error: ${err}`);
      return reply
        .status(500)
        .send({ error: "Failed to upload to the storage" });
    }

    try {
      await prisma.profile.update({
        where: { userId: request.user.id },
        data: {
          avatar: {
            create: {
              originalName: file.filename,
              s3Key: newAvatarKey,
              mimeType: file.mimetype,
              size: data.byteLength,
              uploader: { connect: { id: request.user.id } },
            },
          },
        },
      });
    } catch (err: unknown) {
      request.log.error(`Failed to update avatar in the database: ${err}`);
      await s3.send(
        new DeleteObjectCommand({
          Bucket: process.env.AWS_S3_BUCKET!,
          Key: newAvatarKey,
        }),
      );
      return reply.status(500).send({ error: "Failed to upload avatar" });
    }

    if (oldAvatarKey) {
      try {
        await s3.send(
          new DeleteObjectCommand({
            Bucket: process.env.AWS_S3_BUCKET!,
            Key: oldAvatarKey,
          }),
        );
        await prisma.file.delete({
          where: { s3Key: oldAvatarKey },
        });
      } catch (err: unknown) {
        request.log.error(`Failed to delete old avatar from storage: ${err}`);
      }
    }

    const url = await getUrl(newAvatarKey)!;
    return reply.status(201).send({ url });
  });
};
