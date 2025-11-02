import z from "zod";

const schema = z.object({
  HOST: z.string(),
  PORT: z.coerce.number(),
  NODE_ENV: z.enum(["development", "production"]),
  JWT_SECRET: z.string(),
  STORAGE_URL: z.url(),
  STORAGE_API_KEY: z.string(),
});

function getConfig() {
  return schema.parse(process.env);
}

export { getConfig };
