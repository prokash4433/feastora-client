import { z } from "zod";

/**
 * Server-only environment for Better Auth (FR-010, AD-007) and the ImgBB
 * picture-upload proxy (FR-011, OPEN-07).
 *
 * Better Auth runs inside this Next.js app (`/api/auth/[...all]`), so the
 * session secret, the MongoDB URI and the ImgBB API key live here —
 * server-side only, never with a `NEXT_PUBLIC_` prefix, never in the browser
 * bundle. Google OAuth stays
 * optional: while the credentials are absent the provider is simply not
 * registered and the UI shows a graceful "not configured" state (OPEN-15).
 *
 * NOTE: read `process.env.X` with literal keys so Next.js can inline/static
 * analyse them; empty strings (e.g. `GOOGLE_CLIENT_ID=` in a copied
 * `.env.example`) are treated as "not set".
 */
const emptyToUndefined = (value: unknown): unknown => (value === "" ? undefined : value);

const serverEnvSchema = z
  .object({
    BETTER_AUTH_SECRET: z.preprocess(
      emptyToUndefined,
      z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters").optional(),
    ),
    MONGODB_URI: z.preprocess(
      emptyToUndefined,
      z.string().min(1).default("mongodb://Feastora_DB_USER:DuRH01ewa47OQxri@ac-vwspxhc-shard-00-00.oc3n5pn.mongodb.net:27017,ac-vwspxhc-shard-00-01.oc3n5pn.mongodb.net:27017,ac-vwspxhc-shard-00-02.oc3n5pn.mongodb.net:27017/feastoraDB?ssl=true&replicaSet=atlas-282ki6-shard-0&authSource=admin"),
    ),
    GOOGLE_CLIENT_ID: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    GOOGLE_CLIENT_SECRET: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    IMGBB_API_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  })
  .superRefine((value, ctx) => {
    if (Boolean(value.GOOGLE_CLIENT_ID) !== Boolean(value.GOOGLE_CLIENT_SECRET)) {
      ctx.addIssue({
        code: "custom",
        path: ["GOOGLE_CLIENT_ID"],
        message: "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be provided together",
      });
    }
    if (process.env.NODE_ENV === "production" && !value.BETTER_AUTH_SECRET) {
      ctx.addIssue({
        code: "custom",
        path: ["BETTER_AUTH_SECRET"],
        message:
          "BETTER_AUTH_SECRET is required in production (generate with: openssl rand -base64 32)",
      });
    }
  });

const parsed = serverEnvSchema.safeParse({
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  MONGODB_URI: process.env.MONGODB_URI,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  IMGBB_API_KEY: process.env.IMGBB_API_KEY,
});

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("\n");
  throw new Error(`Invalid server environment variables:\n${issues}`);
}

if (!parsed.data.BETTER_AUTH_SECRET && process.env.NODE_ENV !== "production") {
  console.warn(
    "[env] BETTER_AUTH_SECRET is not set — Better Auth falls back to its " +
      "development-only secret. Set it in .env.local before deploying.",
  );
}

export const serverEnv = Object.freeze({
  /** Signing secret for Better Auth sessions/JWTs (undefined in dev → fallback). */
  betterAuthSecret: parsed.data.BETTER_AUTH_SECRET,
  /** MongoDB connection used by the Better Auth adapter. */
  mongoUri: parsed.data.MONGODB_URI,
  /** Google OAuth is enabled only when both credentials are present. */
  google: Object.freeze({
    enabled: Boolean(parsed.data.GOOGLE_CLIENT_ID && parsed.data.GOOGLE_CLIENT_SECRET),
    clientId: parsed.data.GOOGLE_CLIENT_ID,
    clientSecret: parsed.data.GOOGLE_CLIENT_SECRET,
  }),
  /** ImgBB API key for profile-picture uploads (undefined → uploads disabled). */
  imgbbApiKey: parsed.data.IMGBB_API_KEY,
});
