import { db } from "../configs/db.js";
import type { createPoints } from "./createPoints.js";

// Automatically infer payload from createPoints()
type Payload = ReturnType<typeof createPoints>[number]["payload"];

// Get Qdrant's original point type
type QdrantPoint = Awaited<ReturnType<typeof db.query>>["points"][number];

// Replace its generic payload with your application payload
export type RetrievedPoint = Omit<QdrantPoint, "payload"> & {
  payload: Payload;
};

export async function retrieveChunks(
  embeddings: number[],
): Promise<RetrievedPoint[]> {
  const result = await db.query("suraj", {
    query: embeddings,
    with_payload: true,
    limit: 3,
  });
  return result.points as RetrievedPoint[];
}

export type RetrievedChunks = Awaited<ReturnType<typeof retrieveChunks>>;
