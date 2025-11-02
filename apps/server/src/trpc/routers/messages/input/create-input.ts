import type { MultipartFile, MultipartValue } from "@fastify/multipart";
import z from "zod";

export const createMessageInput = z.object({
  attachments: z
    .union([z.custom<MultipartFile>(), z.array(z.custom<MultipartFile>())])
    .transform((val) => (Array.isArray(val) ? val : [val]))
    .refine((files) => files.length <= 5)
    .refine((files) =>
      files.every((file) => file.file.bytesRead <= 10 * 1024 * 1024),
    )
    .optional(),
  metaId: z.preprocess((file) => (file as MultipartValue).value, z.string()),
  metaType: z.preprocess(
    (file) => (file as MultipartValue).value,
    z.enum(["channel", "conversation"]),
  ),
  tempId: z.preprocess((file) => (file as MultipartValue).value, z.string()),
  contents: z.preprocess((file) => (file as MultipartValue).value, z.string()),
});
