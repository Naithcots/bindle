import z from "zod";

export const ErrorReply = z.object({
  error: z.string(),
  message: z.string(),
  statusCode: z.number(),
});
export type ErrorReply = z.infer<typeof ErrorReply>;
