import { initTRPC } from "@trpc/server";
import type { CreateFastifyContextOptions } from "@trpc/server/adapters/fastify";
import prisma from "./lib/prisma";

export const createContext = ({ req }: CreateFastifyContextOptions) => {
  const fastify = req.server;

  let user: string | null = null;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      const user = fastify.jwt.verify(token ?? "");
      // req.user = user.id;
    } catch (err) {}
  }

  return {
    prisma,
    jwt: fastify.jwt,
    user: req.user || null,
  };
};

export type Context = ReturnType<typeof createContext>;
export const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;
