import { TRPCError } from "@trpc/server";
import bcrypt from "bcryptjs";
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
  current: protectedProcedure.query(async ({ ctx: { prisma, user } }) => {
    const currentUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        profile: true,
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
