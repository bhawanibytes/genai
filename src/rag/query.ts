import { createEmbedding } from "./createEmbeddings.js";
import { retrieveChunks } from "./retrieveChunks.js";
import { buildContext } from "./buildContext.js";
import { generateResponse } from "./generateResponse.js";
import { retrieveBM25 } from "./retrieveBM25.js";
import { filePaths } from "../configs/constant.js";

const query = "महाराजा सूरजमल";

const retrieveVectorChunks = async (query: string) => {
  const embedding = (await createEmbedding([query]))?.[0];
  if (!embedding?.length) {
    throw new Error("Gemini returned no embedding for the query.");
  }
  return await retrieveChunks(embedding);
};

const [vectorChunks, bm25Chunks] = await Promise.all([
  retrieveVectorChunks(query),
  retrieveBM25(filePaths[0], query),
]);

console.log(bm25Chunks);

process.exit(1);

const context = buildContext(vectorChunks);

const res = await generateResponse(context, query);

console.log(res);
