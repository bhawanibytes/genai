import z from "zod";
import "dotenv/config";

const envSchema = z.object({
  QDRANT_API_KEY: z.string(),
  QDRANT_ENDPOINT: z.string(),
  OPENAI_API_KEY: z.string(),
  GEMINI_API_KEY: z.string(),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("Invalid environment variables:");
  console.error(z.prettifyError(result.error));
  process.exit(1);
}

export const env = result.data;
