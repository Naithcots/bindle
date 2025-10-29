import { initTRPC, TRPCError } from "@trpc/server";
import type { Context } from "./context.ts";

export const trpc = initTRPC.context<Context>().create();
export const router = trpc.router;

export const publicProcedure = trpc.procedure;
export const protectedProcedure = trpc.procedure.use(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }

  return next({
    ctx: {
      user: ctx.user,
    },
  });
});
