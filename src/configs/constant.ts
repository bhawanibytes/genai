export const i = { VECTOR_DIMENSIONS: 1536 } as const;

export const files = {
  SURAJ: "./src/docs/suraj.txt",
  ESG: "./src/docs/esg.txt",
} as const;

export const GeminiModel = {
  // Gemini 4
  GEMINI4H: "gemini-4-hydrogen",
  GEMINI4N: "gemini-4-neon",
  GEMINI4C: "gemini-4-carbon",
  GEMINI4A: "gemini-4-argon",

  // Gemini 3
  GEMINI38F: "gemini-3.8-flash",
  GEMINI35F: "gemini-3.5-flash",
  GEMINI35FL: "gemini-3.5-flash-lite",
  GEMINI31FL: "gemini-3.1-flash-lite",
} as const;
