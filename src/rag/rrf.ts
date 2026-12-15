import type { RetrievedPoint } from "./retrieveChunks.js";

export type ScoredChunk = Pick<RetrievedPoint, "payload" | "score">;

export function rrf(chunksList: ScoredChunk[][], k: number) {
  const c = 60;
  const fused = new Map<string, ScoredChunk>();
  for (const chunk of chunksList) {
    let rank = 0;
    for (const { payload } of chunk) {
      const key = payload.source + "#" + payload.paragraphIndex;
      rank = rank + 1;

      const point = fused.get(key) ?? { payload, score: 0 };
      point.score += 1 / (c + rank);
      fused.set(key, point);
    }
  }
  return [...fused.values()].sort((a, b) => b.score - a.score).slice(0, k);
}
