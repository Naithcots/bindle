import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import z from "zod";
import { ErrorReply } from "../../lib/shared/schemas.ts";
import { SignInBody } from "./schemas/signInBody.ts";
import { SignUpBody } from "./schemas/signUpBody.ts";
import { User } from "./schemas/user.ts";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

export const authRouter: FastifyPluginAsyncZod = async (fastify) => {
  fastify.post(
    "/signup-guest",
    {
      config: {
        public: true,
      },
      schema: {
        response: {
          201: z.object({
            id: z.string(),
            nickname: z.string(),
            email: z.email(),
            password: z.string(),
          }),
          400: ErrorReply,
          500: ErrorReply,
        },
      },
    },
    async (_, reply) => {
      const { prisma } = fastify;

      const id = crypto.randomBytes(4).toString("hex");
      const password = crypto.randomBytes(20).toString("hex");
      const randomNick = `Guest${id}`;
      const { profile, ...user } = await prisma.user.create({
        data: {
          email: `guest_${id}@bindle.com`,
          password: await bcrypt.hash(password, 10),
          profile: {
            create: {
              nickname: randomNick,
            },
          },
        },
        select: {
          id: true,
          email: true,
          profile: {
            select: {
              nickname: true,
            },
          },
        },
      });

      reply.status(201).send({
        id: user.id,
        nickname: profile.nickname,
        email: user.email,
        password,
      });
    },
  );

  fastify.post(
    "/signup",
    {
      config: {
        public: true,
      },
      schema: {
        body: SignUpBody,
        response: {
          201: z.object({ nickname: z.string(), email: z.email() }),
          400: ErrorReply,
        },
      },
    },
    async (request, reply) => {
      const { prisma } = fastify;
      const { email, password, nickname } = request.body;

      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return reply.status(400).send({
          error: "Bad Request",
          message: "This email is already registered.",
          statusCode: 400,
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

      return reply.status(201).send({ email, nickname });
    },
  );

  fastify.post(
    "/signin",
    {
      config: {
        public: true,
      },
      schema: {
        body: SignInBody,
        response: {
          200: z.object({
            user: User,
            token: z.jwt(),
          }),
          400: ErrorReply,
        },
      },
    },
    async (request, reply) => {
      const { prisma } = fastify;
      const { email, password: inputPassword } = request.body;

      const userResult = await prisma.user.findUnique({
        where: { email },
        select: {
          password: true,
          id: true,
          email: true,
          _count: { select: { memberOf: true } },
          profile: { include: { avatar: { select: { url: true } } } },
        },
      });

      if (
        !userResult ||
        !(await bcrypt.compare(inputPassword, userResult.password))
      ) {
        return reply.status(400).send({
          error: "Bad Request",
          message: "Invalid credentials.",
          statusCode: 400,
        });
      }

      const { profile, ...user } = userResult;

      const token = request.server.jwt.sign(
        { id: userResult.id },
        { expiresIn: "7d" },
      );

      return {
        token,
        user: {
          profile,
          id: user.id,
          email: user.email,
          serverCount: userResult._count.memberOf,
          avatarUrl: profile.avatar?.url || null,
          nickname: profile.nickname,
        },
      };
    },
  );

  fastify.get(
    "/current",
    {
      schema: {
        response: {
          200: User,
          401: ErrorReply,
        },
      },
    },
    async (request, reply) => {
      const { prisma } = fastify;
      const { user } = request;

      const foundUser = await prisma.user.findUnique({
        where: { id: user.id },
        select: {
          profile: { include: { avatar: { select: { url: true } } } },
          id: true,
          email: true,
        },
      });

      if (!foundUser) {
        return reply.status(401).send({
          error: "Unauthorized",
          message: "User not found.",
          statusCode: 401,
        });
      }

      const { email, id, profile } = foundUser;

      return reply.status(200).send({
        id,
        email,
        avatarUrl: profile.avatar?.url || null,
        nickname: profile.nickname,
      });
    },
  );

  fastify.get(
    "/friends",
    {
      schema: {
        response: {
          200: z.array(User),
        },
      },
    },
    async (request, reply) => {
      const { prisma } = fastify;
      const { user } = request;

      const friends = await prisma.user.findMany({
        where: {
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
        select: {
          id: true,
          email: true,
          profile: {
            select: {
              nickname: true,
              avatar: { select: { url: true } },
            },
          },
        },
      });

      return reply.status(200).send(
        friends.map((user) => ({
          id: user.id,
          email: user.email,
          nickname: user.profile.nickname,
          avatarUrl: user.profile.avatar?.url || null,
        })),
      );
    },
  );

  fastify.get(
    "/friends/requests",
    {
      schema: {
        response: {
          200: z.object({
            sent: z.array(User),
            received: z.array(User),
          }),
        },
      },
    },
    async (request, reply) => {
      const { prisma } = fastify;
      const { user } = request;

      const [sent, received] = await Promise.all([
        prisma.user.findMany({
          where: {
            sentFriendRequests: {
              some: { recipientId: user.id, status: "PENDING" },
            },
          },
          include: {
            profile: { include: { avatar: { select: { url: true } } } },
            _count: { select: { memberOf: true } },
          },
        }),
        prisma.user.findMany({
          where: {
            receivedFriendRequests: {
              some: { senderId: user.id, status: "PENDING" },
            },
          },
          include: {
            profile: { include: { avatar: { select: { url: true } } } },
            _count: { select: { memberOf: true } },
          },
        }),
      ]);

      return reply.status(200).send({
        sent: sent.map((user) => ({
          id: user.id,
          email: user.email,
          nickname: user.profile.nickname,
          avatarUrl: user.profile.avatar?.url || null,
          serverCount: user._count.memberOf,
        })),
        received: received.map((user) => ({
          id: user.id,
          email: user.email,
          avatarUrl: user.profile.avatar?.url || null,
          nickname: user.profile.nickname,
          serverCount: user._count.memberOf,
        })),
      });
    },
  );

  fastify.put(
    "/avatar",
    {
      schema: {
        body: z.object({
          key: z.string().min(1),
          publicUrl: z.url().nullish(),
        }),
        response: {
          201: z.NEVER,
          500: ErrorReply,
        },
      },
    },
    async (request, reply) => {
      const { prisma } = fastify;
      const {
        user,
        body: { key, publicUrl },
      } = request;

      const publicUrlOverride =
        publicUrl ?? `${fastify.config.AWS_S3_PUBLIC_BASE_URL}/${key}`;

      await prisma.user.update({
        where: { id: user.id },
        data: {
          profile: {
            update: {
              avatar: {
                create: {
                  url: publicUrlOverride,
                  uploader: {
                    connect: { id: user.id },
                  },
                },
              },
            },
          },
        },
      });
    },
  );
};
