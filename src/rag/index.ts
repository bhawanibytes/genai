import { chunkDocument } from "./chunkDocuments.js";
import { loadDocuments } from "./loadDocuments.js";
import { createEmbedding } from "./createEmbeddings.js";
import { createPoints } from "./createPoints.js";
import { db } from "../configs/db.js";
import { files, i } from "../configs/constant.js";

const content = await loadDocuments(files.ESG);

const chunks = chunkDocument(content);

// create embeddings
const embeddings = await createEmbedding(chunks);

// create points
const points = createPoints(files.ESG, chunks, embeddings as number[][]);

// store embeddings
console.log(`Storing ${points.length} embeddings in Qdrant...`);
const collection = await db.collectionExists("esg");
if (!collection.exists) {
  await db.createCollection("esg", {
    vectors: { size: i.VECTOR_DIMENSIONS, distance: "Cosine" },
  });
}
const result = await db.upsert("esg", { points });
console.log(result);

// appendFileSync("./src/docs/jaadu.txt", chunks.join("\n\n"));
