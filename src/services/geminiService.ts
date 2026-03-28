import { GoogleGenAI, Type } from "@google/genai";
import { OCRResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function processBillPDF(base64Data: string): Promise<OCRResult> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          {
            text: `這是一張水費或電費帳單的 PDF 檔案。請幫我辨識以下資訊並以 JSON 格式回傳：
            1. 帳單類型 (type): 'water' (水費) 或 'electricity' (電費)
            2. 帳單年份 (year): 西元年份
            3. 帳單月份 (month): 1-12
            4. 使用度數 (usage): 數值
            5. 應繳總金額 (amount): 數值
            
            請確保回傳的是純 JSON 格式。`,
          },
          {
            inlineData: {
              mimeType: "application/pdf",
              data: base64Data,
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING, enum: ['water', 'electricity'] },
          year: { type: Type.NUMBER },
          month: { type: Type.NUMBER },
          usage: { type: Type.NUMBER },
          amount: { type: Type.NUMBER },
        },
        required: ['type', 'year', 'month', 'usage', 'amount'],
      },
    },
  });

  const text = response.text;
  return JSON.parse(text);
}
