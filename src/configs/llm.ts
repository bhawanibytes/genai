import { GoogleGenAI } from "@google/genai";
import { env } from "../configs/env.js";

export const google = new GoogleGenAI({
  apiKey: env.GEMINI_API_KEY,
});
