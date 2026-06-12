import { z } from "zod";

/**
 * MindCampus Environment Configuration
 * Uses Zod for type-safe environment access.
 */

const optionalString = z.preprocess(
  (value) => value === "" ? undefined : value,
  z.string().optional()
);

const numberFromEnv = (defaultValue: number) => z.preprocess(
  (value) => value === "" ? undefined : value,
  z.coerce.number().default(defaultValue)
);

const booleanFromEnv = (defaultValue: boolean) => z.preprocess(
  (value) => typeof value === "string" ? value.toLowerCase() === "true" : value,
  z.boolean().default(defaultValue)
);

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string(),
  VERCEL_URL: optionalString,
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  SUPABASE_JWT_SECRET: optionalString,
  SUPABASE_REPLICA_URL: optionalString,
  OPENAI_API_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  RESEND_API_KEY: optionalString,
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: optionalString,
  UPSTASH_REDIS_REST_URL: z.string().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  UPSTASH_REDIS_REST_URL_SECONDARY: optionalString,
  UPSTASH_REDIS_REST_TOKEN_SECONDARY: optionalString,
  JWT_SECRET: optionalString,
  JWT_SECRET_PREVIOUS: optionalString,
  AWS_REGION: z.string().default("us-east-1"),
  ALLOWED_HOSTS: z.string().default("localhost,127.0.0.1"),
  ALERT_EMAIL: z.string().default("admin@mindcampus.io"),
  SLACK_WEBHOOK_URL: optionalString,
  LOG_STREAM_ENDPOINT: optionalString,
  LOG_STREAM_API_KEY: optionalString,
  DEFAULT_TIMEOUT_MS: numberFromEnv(30000),
  DEFAULT_RETRY_COUNT: numberFromEnv(3),
  QUEUE_WORKER_LIMIT: numberFromEnv(50),
  RATE_LIMIT_DEFAULT_MAX: numberFromEnv(30),
  RATE_LIMIT_DEFAULT_WINDOW_MS: numberFromEnv(60000),
  QUOTA_ENTERPRISE_SEATS: numberFromEnv(1000),
  AI_MODEL_EFFICIENT: z.string().default("gpt-4o-mini"),
  AI_MODEL_PREMIUM: z.string().default("gpt-4o"),
  AI_COST_PER_1K_TOKENS: numberFromEnv(0.00015),
  STRICT_CONSISTENCY: booleanFromEnv(false),
  REPLAY_SYSTEM_ENABLED: booleanFromEnv(true),
  MULTI_REGION_ROUTING_ENABLED: booleanFromEnv(false),
  CHAOS_ENABLED: booleanFromEnv(false),
  CHAOS_PROBABILITY: numberFromEnv(0.05),
  CHAOS_TARGETS: z.string().default("redis,database,stripe,ai"),
  CHAOS_LATENCY_MS: numberFromEnv(3000),
});

// Skip validation on client to prevent crashes
const processEnv = typeof window === "undefined" 
  ? process.env 
  : {
      NODE_ENV: process.env.NODE_ENV,
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    };

const parsed = envSchema.safeParse(processEnv);

if (!parsed.success && typeof window === "undefined") {
  const errors = parsed.error.format();
  console.warn("⚠️ Environment validation failed:", JSON.stringify(errors, null, 2));
  
  // In production, we should probably throw if critical variables are missing
  if (process.env.NODE_ENV === "production") {
    const criticalMissing = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"];
    if (criticalMissing.some(key => !process.env[key])) {
       throw new Error(`CRITICAL_ENV_MISSING: ${criticalMissing.join(", ")}`);
    }
  }
}

// Strictly Typed Environment Export
export type Env = z.infer<typeof envSchema>;

const baseEnv = (parsed.success ? parsed.data : processEnv) as Env;

// Automatic URL resolution for Vercel/Preview deployments
const resolvedUrl = typeof window !== "undefined"
  ? window.location.origin
  : baseEnv.NEXT_PUBLIC_APP_URL || (baseEnv.VERCEL_URL ? `https://${baseEnv.VERCEL_URL}` : "http://localhost:3000");

export const env: Env & { APP_URL: string } = {
  ...baseEnv,
  APP_URL: resolvedUrl,
};
