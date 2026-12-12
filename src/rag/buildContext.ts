import type { RetrievedChunks } from "./retrieveChunks.js";

export function buildContext(chunks: RetrievedChunks) {
  return chunks
    .map((chunk, index) => {
      const { text, source, paragraphIndex } = chunk.payload;
      return `File: ${source} - Paragraph ${paragraphIndex} - ${text}`;
    })
    .join("\n\n");
}
