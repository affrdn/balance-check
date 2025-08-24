import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  EVM_RPC: z.string().url().optional(),
});

type AppConfig = z.infer<typeof schema>;

const _parsed = schema.safeParse(process.env);
if (!_parsed.success) {
  console.error(
    "❌ Invalid environment variables:",
    _parsed.error.flatten().fieldErrors
  );
  process.exit(1);
}

export const config: AppConfig = _parsed.data;
