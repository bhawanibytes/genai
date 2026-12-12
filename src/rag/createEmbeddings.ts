import { google } from "../configs/llm.js";

export async function createEmbedding(query: string[]) {
  const response = await google.models.embedContent({
    model: "gemini-embedding-2",
    contents: query.map((text) => ({ parts: [{ text }] })),
    config: {
      outputDimensionality: 1536,
    },
  });

  return response.embeddings?.map((val) => val.values);
}

// import OpenAI from "openai";

// const openai = new OpenAI({
//   apiKey: env.OPENAI_API_KEY,
// });

// const embedding = await openai.embeddings.create({
//   model: "text-embedding-3-small",
//   input: "Your text string goes here",
//   encoding_format: "float",
// });

// console.log(embedding);
