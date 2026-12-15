import { chunkDocument } from "./chunkDocuments.js";
import { loadDocuments } from "./loadDocuments.js";
import type { RetrievedChunks } from "./retrieveChunks.js";
import { tokenizeText } from "./tokenizeText.js";

type BM25Chunk = {
  payload: RetrievedChunks[number]["payload"];
  tokens: ReturnType<typeof tokenizeText>;
};

export async function retrieveBM25(source: string, query: string) {
  // 1. tokenize the doc's chunks
  const chunks: BM25Chunk[] = [];
  const paragraphs = chunkDocument(await loadDocuments(source));
  // 1.1 create list with metadata and tokens
  for (const [i, val] of paragraphs.entries()) {
    chunks.push({
      payload: {
        text: val,
        source,
        paragraphIndex: i + 1,
      },
      tokens: tokenizeText(val),
    });
  }
  //   console.log(chunks)

  // 2. retrieve the main keywords/token from the query
  const keywords = [...new Set(tokenizeText(query))];
  //   console.log(keywords)
  const N = chunks.length;

  // 3. check query's token's weight against tokenized chunks
  const keywordsWeights = keywords.map((keyword) => {
    const df = chunks.filter((chunk) => chunk.tokens.includes(keyword)).length;
    const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
    return { keyword, idf };
  });

  // 4. Length normalization & score
  const totalToken = chunks.reduce(
    (sum, chunk) => chunk.tokens.length + sum,
    0,
  );

  const avgdl = totalToken / chunks.length;
  // constant variables
  const k1 = 1.2;
  const b = 0.75;

  const scoredChunks = chunks.map((chunk) => {
    let score = 0;
    for (const { keyword, idf } of keywordsWeights) {
      const tf = chunk.tokens.filter((token) => token === keyword).length;
      const d = chunk.tokens.length;
      const lengthNorm = 1 - b + b * (d / avgdl);
      score += (idf * (tf * (k1 + 1))) / (tf + k1 * lengthNorm);
    }
    return { payload: chunk.payload, score };
  });

  // return top 3 chunks in sorted manner
  return scoredChunks
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}
