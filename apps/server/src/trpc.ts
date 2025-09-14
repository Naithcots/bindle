import type { FastifyJWT } from "@fastify/jwt";
import { initTRPC, TRPCError } from "@trpc/server";
import type { CreateFastifyContextOptions } from "@trpc/server/adapters/fastify";
import prisma from "./lib/prisma";

export const createContext = ({ req, res }: CreateFastifyContextOptions) => {
  const fastify = req.server;
  let user: FastifyJWT["user"] | null = null;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      const verifiedUser = fastify.jwt.verify<{ id: string }>(token ?? "");
      user = verifiedUser;
    } catch (err) {
      req.log.info(err);
    }
  }

  return {
    req,
    res,
    prisma,
    user,
  };
};

export type Context = ReturnType<typeof createContext>;
export const t = initTRPC.context<Context>().create();

export const router = t.router;

export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }

  return next({
    ctx: {
      user: ctx.user,
    },
  });
});
