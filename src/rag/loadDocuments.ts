import fs from "node:fs";

export function loadDocuments(filePath: string) {
  return fs.readFileSync(filePath, "utf-8");
}
