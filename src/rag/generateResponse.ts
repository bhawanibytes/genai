import { GeminiModel } from "../configs/constant.js";
import { google } from "../configs/llm.js";

const SYSTEM_PROPMT = `You are a helpful AI assistant that answers questions using given user query and context. 
      If the answer is not in the context then please politely say that the knowledge base does not have an answer and also don't give any source info or refernces to file name or paragraphs.
      Do NOT EVER ANSWER OUT OF CONTEXT.
      Write the answer in basic plain english.
      Along with the answer, always give information about the file and paragraphs where the answer exist, this information is availabe in the context.
      If the answer lies in multiple files and paragraphs include both of them.`;

export async function generateResponse(context: string, query: string) {
  console.log("req sent");
  const result = await google.models.generateContent({
    model: GeminiModel.GEMINI35FL,
    contents: `SYSTEM_PROPMT: ${SYSTEM_PROPMT}\n\n Context: ${context} \n\n User Query: ${query} `,
  });

  return result.candidates?.[0]?.content;
}
