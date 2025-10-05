import type { MultipartFile } from "@fastify/multipart";
import { prisma } from "@repo/db";
import { TRPCError } from "@trpc/server";
import bcrypt from "bcryptjs";
import type { FastifyPluginAsync } from "fastify";
import authContext from "../../context/auth-context.ts";
import { uploadFile } from "../../lib/storage.ts";
import { protectedProcedure, publicProcedure, router } from "../../trpc.ts";
import { signInInput } from "./input/sign-in.input.ts";
import { signUpInput } from "./input/sign-up.input.ts";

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

      const userResult = await prisma.user.findUnique({
        where: { email },
        select: {
          profile: true,
          id: true,
          email: true,
          password: true,
          _count: { select: { memberOf: true } },
        },
      });

      if (!userResult)
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid credentials.",
        });

      const { password, profile, ...user } = userResult;

      if (!profile || !(await bcrypt.compare(inputPassword, password))) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid credentials.",
        });
      }

      const token = req.server.jwt.sign(
        { id: userResult.id },
        { expiresIn: "7d" },
      );
      return {
        user: { ...user, profile, serverCount: user._count.memberOf },
        token,
      };
    }),
  current: protectedProcedure.query(async ({ ctx: { prisma, user } }) => {
    const currentUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        profile: { include: { avatar: { select: { url: true } } } },
        id: true,
        email: true,
        _count: { select: { memberOf: true } },
      },
    });

    if (!currentUser || !currentUser.profile) {
      return null;
    }

    const { _count, profile, ...rest } = currentUser;
    return {
      ...rest,
      profile,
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

    let url: string;
    try {
      const response = await uploadFile(data, file.mimetype, file.filename);
      url = response.url;
    } catch {
      return reply
        .status(500)
        .send({ error: "Failed to upload to the storage" });
    }

    await prisma.profile.update({
      where: { userId: request.user.id },
      data: {
        avatar: {
          create: {
            url,
            mimeType: file.mimetype,
            size: data.byteLength,
            uploader: { connect: { id: request.user.id } },
          },
        },
      },
    });

    return reply.status(201).send({ url });
  });
};
