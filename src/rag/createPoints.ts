import type { Schemas } from "@qdrant/js-client-rest";
import { randomUUID } from "crypto";

export function createPoints(
  source: string,
  chunks: string[],
  embeddings: number[][],
) {
  return chunks.map(
    (chunk, index) =>
      ({
        id: randomUUID(),
        vector: embeddings[index]!,
        payload: {
          text: chunk,
          source: source,
          paragraphIndex: index + 1,
        },
      }) satisfies Schemas["PointStruct"],
  );
}
