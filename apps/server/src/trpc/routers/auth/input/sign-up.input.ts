import validator from "validator";
import { z } from "zod";

export const signUpInput = z
  .object({
    email: z.email("Invalid email address"),
    nickname: z
      .string()
      .min(3, "Nickname must be at least 3 characters long")
      .max(32, "Nickname must be at most 32 characters long"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long")
      .max(64, "Password must be at most 64 characters long")
      .refine(
        (val) =>
          validator.isStrongPassword(val, {
            minLength: 8,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 1,
          }),
        {
          message:
            "Password is not strong enough. It should be at least 8 characters long and include at least one lowercase letter, one uppercase letter, one number, and one symbol.",
        },
      ),
    confirmPassword: z.string(),
  })
  .superRefine(({ password, confirmPassword }, ctx) => {
    if (password !== confirmPassword) {
      ctx.addIssue({
        code: "custom",
        message: "Passwords do not match",
        path: ["confirmPassword"],
      });
    }
  });
