import { createEmbedding } from "./createEmbeddings.js";
import { retrieveChunks } from "./retrieveChunks.js";
import { buildContext } from "./buildContext.js";
import { generateResponse } from "./generateResponse.js";
import { retrieveBM25 } from "./retrieveBM25.js";
import { files } from "../configs/constant.js";
import { rrf } from "./rrf.js";

const query = "What is esg explain in detail";

const retrieveVectorChunks = async (query: string) => {
  const embedding = (await createEmbedding([query]))?.[0];
  if (!embedding?.length) {
    throw new Error("Gemini returned no embedding for the query.");
  }
  return await retrieveChunks(embedding);
};

const [vectorChunks, bm25Chunks] = await Promise.all([
  retrieveVectorChunks(query),
  retrieveBM25(files.SURAJ, query),
]);

const relevantChunks = rrf([vectorChunks, bm25Chunks], 3);

const context = buildContext(relevantChunks);

const res = await generateResponse(context, query);

console.log(res?.parts![0]?.text);
