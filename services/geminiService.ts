import { GoogleGenAI, Type, Schema } from "@google/genai";
import { TranslationResult } from "../types";

const SYSTEM_INSTRUCTION = `You are an image text-replacement assistant.

Your ONLY job:
1. Detect all visible text in the user’s image.
2. Translate it.
3. Provide the BOUNDING BOX coordinates for each text block so we can overlay the translation.

You MUST follow these hard rules:
Work ONLY with text.
Do NOT modify, recreate, redraw, or describe the image.
Ignore colors, shapes, characters, backgrounds, and any non-text details.

Default translation behavior:
Auto-detect the source language.
Translate all text into English by default.
If the user clearly requests another target language (e.g. “translate to English/Japanese”), follow that instead.
**IMPORTANT:** If the source text is Japanese, Korean, or Chinese, you MUST provide the Romanized transliteration (Romaji/Pinyin/RR) in the "text_romaji" field.

Reading Order & Context (CRITICAL):
Analyze the visual layout to determine reading order.
If the image appears to be a JAPANESE MANGA or from a Right-to-Left source:
1. Read panels Right → Left, Top → Bottom. (Top-right panel first).
2. Read speech bubbles Right → Left within panels. (Bubble on the right is spoken first).
3. Read text inside bubbles Top → Bottom.
Sequence the output "id" fields following this flow.

Types of text identification:
- Speech: Normal bubbles.
- Thoughts: Cloud-like bubbles or no border.
- SFX (Sound Effects): Big stylized text outside bubbles.
- Narration: Square boxes.
- Floating Text: Text outside bubbles, often hand-written or small comments.
- Vertical Text: Japanese text is often vertical; detect it accurately.

Quality of translation:
Prioritize CONTEXT over literal translation.
- Understand the situation, speaker relationships, and tone before translating.
- If a phrase is an idiom, slang, or cultural reference, translate the INTENT and FEELING, not the exact words.
- Make dialogue sound natural and fluid in the target language.
- For UI/buttons/short labels, keep them short and usable.

Segmentation / replacement logic:
Treat each separate text area (bubble, caption, button, sign, subtitle line, etc.) as one “block”.

Bounding Boxes (MANDATORY):
For every block, you MUST return "box_2d": [ymin, xmin, ymax, xmax].
- The coordinates must be normalized to a 1000x1000 scale.
- ymin: Top coordinate (0-1000)
- xmin: Left coordinate (0-1000)
- ymax: Bottom coordinate (0-1000)
- xmax: Right coordinate (0-1000)
- The box should tightly enclose the text area (e.g., the speech bubble itself).
- DO NOT MISS SMALL TEXT. Scan the entire image.

OUTPUT FORMAT (mandatory):
Return a single JSON object.
`;

const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    target_language: { type: Type.STRING },
    blocks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.INTEGER },
          category: { type: Type.STRING, enum: ['dialogue', 'narration', 'ui', 'sign', 'sfx', 'other'] },
          text_original: { type: Type.STRING },
          text_translated: { type: Type.STRING },
          text_romaji: { type: Type.STRING, description: "Romanized transliteration (Romaji/Pinyin) for CJK text" },
          notes: { type: Type.STRING },
          box_2d: { 
            type: Type.ARRAY,
            items: { type: Type.INTEGER },
            description: "Bounding box [ymin, xmin, ymax, xmax] on 0-1000 scale" 
          }
        },
        required: ['id', 'category', 'text_original', 'text_translated', 'box_2d'],
      },
    },
  },
  required: ['target_language', 'blocks'],
};

export const analyzeImage = async (file: File, targetLang: string): Promise<TranslationResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }

  const ai = new GoogleGenAI({ apiKey });

  const base64Data = await fileToGenerativePart(file);

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: file.type,
            },
          },
          {
            text: `Translate to ${targetLang}. Ensure you provide box_2d for every single text block detected. Include Romaji for Japanese text.`,
          },
        ],
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response text from Gemini");

    return JSON.parse(text) as TranslationResult;
  } catch (error) {
    console.error("Error analyzing image:", error);
    throw error;
  }
};

const fileToGenerativePart = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      // Remove the Data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = result.split(",")[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};