
import { GoogleGenAI, Type } from "@google/genai";
import { Reflection, SessionInsight } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSessionInsights = async (reflections: Reflection[]): Promise<SessionInsight> => {
  if (reflections.length === 0) {
    return {
      summary: "No reflections submitted yet.",
      commonConfusion: [],
      followUps: []
    };
  }

  const prompt = `
    Analyze the following student reflections from a virtual learning session.
    Provide a cohesive summary of the session vibe, list the most common points of confusion, 
    and suggest which specific areas or students might need a follow-up.

    Reflections:
    ${reflections.map(r => `Clicked: ${r.clicked} | Unclear: ${r.unclear}`).join('\n')}
  `;

  try {
    // Fix: Use responseSchema with propertyOrdering and ensure gemini-3-flash-preview is used for efficiency
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            commonConfusion: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            followUps: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          propertyOrdering: ["summary", "commonConfusion", "followUps"]
        }
      }
    });

    // Fix: Extract and parse text from response using the correct .text property access (not a method)
    const jsonStr = response.text?.trim() || "{}";
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return {
      summary: "Failed to generate AI insights at this time.",
      commonConfusion: reflections.map(r => r.unclear).slice(0, 3),
      followUps: ["General review session suggested."]
    };
  }
};
