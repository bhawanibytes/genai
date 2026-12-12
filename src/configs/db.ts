import { QdrantClient } from "@qdrant/js-client-rest";
import { env } from "./env.js";

export const db = new QdrantClient({
  url: env.QDRANT_ENDPOINT,
  apiKey: env.QDRANT_API_KEY,
});
