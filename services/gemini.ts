import { GoogleGenAI, Type } from "@google/genai";
import { Template, OrderStatus } from '../types';
import { DEFAULT_MAPPING_PROMPT, ORDER_STATUSES } from '../constants';

export const mapTemplatesWithAI = async (templates: Template[]): Promise<Record<string, string>> => {
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    console.warn("No Gemini API Key found");
    return {};
  }

  // Simplified template representation for the AI to save tokens
  const simplifiedTemplates = templates.map(t => ({
    name: t.name,
    status: t.status,
    // Extracting a snippet of text from components if possible
    content: t.components.find((c: any) => c.type === 'BODY')?.text || "No text content"
  }));

  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `${DEFAULT_MAPPING_PROMPT}
  
  Order Statuses:
  ${JSON.stringify(ORDER_STATUSES)}

  Available Templates:
  ${JSON.stringify(simplifiedTemplates)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          description: "Mapping of order statuses to template names",
          properties: Object.fromEntries(
            ORDER_STATUSES.map(status => [
              status, 
              { type: Type.STRING, description: "The matching template name or empty string" }
            ])
          )
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return {};
  } catch (error) {
    console.error("Gemini Mapping Error:", error);
    throw error;
  }
};