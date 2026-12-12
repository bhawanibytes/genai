import { chunkDocument } from "./chunkDocuments.js";
import { loadDocuments } from "./loadDocuments.js";
import { createEmbedding } from "./createEmbeddings.js";
import { createPoints } from "./createPoints.js";
import { db } from "../configs/db.js";
import { i } from "../configs/constant.js";

const filePaths = ["./src/docs/suraj.txt"] as const;

const content = loadDocuments(filePaths[0]);

const chunks = chunkDocument(content);

// create embeddings
const embeddings = await createEmbedding(chunks);

// create points
const points = createPoints(filePaths[0], chunks, embeddings as number[][]);

// store embeddings
console.log(`Storing ${points.length} embeddings in Qdrant...`);
const collection = await db.collectionExists("suraj");
if (!collection.exists) {
  await db.createCollection("suraj", {
    vectors: { size: i.VECTOR_DIMENSIONS, distance: "Cosine" },
  });
}
const result = await db.upsert("suraj", { points });
console.log(result);

// appendFileSync("./src/docs/jaadu.txt", chunks.join("\n\n"));
