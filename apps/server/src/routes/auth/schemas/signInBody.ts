import { z } from "zod";

export const SignInBody = z.object({
  email: z.email("Invalid email address"),
  password: z.string(),
});
