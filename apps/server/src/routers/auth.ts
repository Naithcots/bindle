import { z } from "zod";
import { publicProcedure, router } from "../trpc";

export const authRouter = router({
  signIn: publicProcedure
    .input(z.object({ email: z.email(), password: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const { email, password } = input;

      // Implement your sign-in logic here

      return { success: true };
    }),
});
