import type { MultipartFile } from "@fastify/multipart";
import z from "zod";
import * as zfd from "zod-form-data";

export const createMessageInput = zfd.formData(
  z.object({
    metaId: zfd.text(z.string()),
    metaType: zfd.text(z.enum(["channel", "conversation"])),
    tempId: zfd.text(z.string()),
    contents: zfd.text(z.string()),
    files: zfd.file(z.custom<MultipartFile>()).array().max(5).optional(),
  }),
);
