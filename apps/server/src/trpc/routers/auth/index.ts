import crypto from "node:crypto";
import { TRPCError } from "@trpc/server";
import bcrypt from "bcryptjs";
import z from "zod";
import { protectedProcedure, publicProcedure, router } from "../../index.ts";
import { userOutput } from "../../shared/output/user-output.ts";
import { signInInput } from "./input/sign-in.input.ts";
import { signUpInput } from "./input/sign-up.input.ts";
import { pendingFriendRequestsOutput } from "./output/pending-friend-requests.output.ts";

export const authRouter = router({
  signUpGuest: publicProcedure.mutation(async ({ ctx: { prisma } }) => {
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
        profile: true,
      },
    });

    if (!profile)
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to create guest user profile.",
      });

    return {
      id: user.id,
      nickname: profile.nickname,
      email: user.email,
      password,
    };
  }),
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
    .output(z.object({ user: userOutput, token: z.string() }))
    .mutation(async ({ input, ctx: { prisma, req } }) => {
      const { email, password: inputPassword } = input;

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
        token,
        user: {
          id: user.id,
          email: user.email,
          profile: profile,
          serverCount: userResult._count.memberOf,
          avatarUrl: profile.avatar?.url || null,
          nickname: profile.nickname,
        },
      };
    }),
  current: protectedProcedure
    .output(userOutput)
    .query(async ({ ctx: { prisma, user } }) => {
      const currentUser = await prisma.user.findUnique({
        where: { id: user.id },
        select: {
          profile: { include: { avatar: { select: { url: true } } } },
          id: true,
          email: true,
          _count: { select: { memberOf: true } },
        },
      });

      if (!currentUser || !currentUser.profile)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found.",
        });

      return {
        id: currentUser.id,
        email: currentUser.email,
        profile: currentUser.profile,
        serverCount: currentUser._count.memberOf,
        avatarUrl: currentUser.profile.avatar?.url || null,
        nickname: currentUser.profile.nickname,
      };
    }),
  servers: protectedProcedure.query(async ({ ctx: { user, prisma } }) => {
    const servers = await prisma.server.findMany({
      where: { members: { some: { id: user.id } } },
    });
    return servers;
  }),
  friends: protectedProcedure.query(async ({ ctx: { prisma, user } }) => {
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
      include: {
        profile: true,
      },
    });

    return friends.map(({ id, profile }) => ({ ...profile, userId: id }));
  }),
  pendingFriendRequests: protectedProcedure
    .output(pendingFriendRequestsOutput)
    .query(async ({ ctx: { prisma, user } }) => {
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

      return {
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
      };
    }),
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
