import { z } from "zod";

const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1).optional(),
  APP_URL: z.string().url().optional(),
  ADMIN_USERNAME: z.string().default("admin"),
  ADMIN_PASSWORD: z.string().optional(),
  ADMIN_SESSION_SECRET: z.string().optional(),
  ASSIGNMENT_SEED: z.string().optional(),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60_000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(60),
  RESPECT_DNT: z
    .string()
    .optional()
    .transform((v) => v !== "false"),
  DATA_RETENTION_DAYS: z.coerce.number().default(365),
  IP_HASH_SALT: z.string().default("mynextbirth-dev-salt"),
});

export type ServerEnv = z.infer<typeof serverSchema>;

let cached: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  cached = serverSchema.parse({
    NODE_ENV: process.env.NODE_ENV,
    DATABASE_URL: process.env.DATABASE_URL,
    APP_URL: process.env.APP_URL,
    ADMIN_USERNAME: process.env.ADMIN_USERNAME,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
    ASSIGNMENT_SEED: process.env.ASSIGNMENT_SEED,
    RATE_LIMIT_WINDOW_MS: process.env.RATE_LIMIT_WINDOW_MS,
    RATE_LIMIT_MAX_REQUESTS: process.env.RATE_LIMIT_MAX_REQUESTS,
    RESPECT_DNT: process.env.RESPECT_DNT,
    DATA_RETENTION_DAYS: process.env.DATA_RETENTION_DAYS,
    IP_HASH_SALT: process.env.IP_HASH_SALT,
  });
  return cached;
}

export function getPublicSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.APP_URL ??
    "http://localhost:3000"
  );
}

export function getSiteName(): string {
  return process.env.NEXT_PUBLIC_SITE_NAME ?? "MyNextBirth";
}
