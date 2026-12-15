import fs from "node:fs/promises";

export function loadDocuments(filePath: string) {
  return fs.readFile(filePath, "utf-8");
}
