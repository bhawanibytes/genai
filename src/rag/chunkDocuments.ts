export function chunkDocument(content: string) {
  return content
    .trim()
    .split("\n\n")
    .map((val) => val.trim())
    .filter((val) => val.length > 0);
}
