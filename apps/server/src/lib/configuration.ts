import z from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "production"]),
  HOST: z.string(),
  PORT: z.coerce.number(),
  JWT_SECRET: z.string(),

  CORS_ORIGIN: z.preprocess((val, ctx) => {
    if (typeof val !== "string") {
      ctx.issues.push({
        code: "custom",
        message: "CORS_ORIGIN must be a comma-separated string",
        input: val,
      });
      return z.NEVER;
    }

    return val.split(",").map((s) => s.trim());
  }, z.array(z.url()).min(1)),

  DATABASE_URL: z.string(),
  SHADOW_DATABASE_URL: z.string(),

  AWS_S3_ENDPOINT: z.string().nullish(),
  AWS_S3_PUBLIC_BASE_URL: z.url(),
  AWS_S3_REGION: z.string(),
  AWS_S3_BUCKET_NAME: z.string(),
  AWS_ACCESS_KEY_ID: z.string(),
  AWS_SECRET_ACCESS_KEY: z.string(),
});

async function getConfig() {
  return schema.parseAsync(process.env);
}

export type Config = z.infer<typeof schema>;
export { getConfig };
