import type { ScoredChunk } from "./rrf.js";

export function buildContext(chunks: ScoredChunk[]) {
  return chunks
    .map((chunk, index) => {
      const { text, source, paragraphIndex } = chunk.payload;
      return `File: ${source} - Paragraph ${paragraphIndex} - ${text}`;
    })
    .join("\n\n");
}
