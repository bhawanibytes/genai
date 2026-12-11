import { db } from "../configs/db.js";
import fs from "node:fs";

const queryText = "Vegetarian Dishes";
const resultsFile = "./src/qdrant/search-results.txt";

const results = await db.query("items", {
  query: {
    text: queryText,
    model: "sentence-transformers/all-MiniLM-L6-v2",
  },
  with_payload: true,
  limit: 5,
});

fs.appendFile(resultsFile, `Results for the Query: ${queryText}\n`, (err) => {
  if (err) {
    console.error(err);
    return;
  }
  console.log("Saving the results to file");
});

for (const result of results.points) {
  const point = `
    Item: ${result.payload?.item_name || "N/A"}
    Score: ${result.score}
    Description: ${result.payload?.description || "N/A"}
    Price: ${result.payload?.price || "N/A"}
    ---`;
  console.log(point);

  fs.appendFile(resultsFile, `${point}\n`, (err) => {
    if (err) {
      console.error(err);
      return;
    }
  });
}

fs.appendFile(
  resultsFile,
  `Results ends here for the query: ${queryText}\n`,
  (err) => {
    if (err) {
      console.error(err);
      return;
    }
    console.log("Result Saved!");
  },
);
