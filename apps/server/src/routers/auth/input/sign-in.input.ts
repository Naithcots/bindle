import { z } from "zod";

export const signInInput = z.object({
  email: z.email("Invalid email address"),
  password: z.string(),
});
