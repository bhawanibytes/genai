import { createEmbedding } from "./createEmbeddings.js";
import { retrieveChunks } from "./retrieveChunks.js";
import { buildContext } from "./buildContext.js";
import { generateResponse } from "./generateResponse.js";

const query =
  "Maharaja Surajmal ne kaun-kaun se yuddh lade, points mein likh ke batao, short me. ";

const embedding = (await createEmbedding([query]))?.[0];
if (!embedding?.length) {
  throw new Error("Gemini returned no embedding for the query.");
}

const chunks = await retrieveChunks(embedding);

const context = buildContext(chunks);

const res = await generateResponse(context, query);

console.log(res);
