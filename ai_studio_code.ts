import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

// 1. Script Breakdown Logic
export const analyzeScript = async (scriptText: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Analyze the following film script excerpt and extract key pre-production elements:
    Script: ${scriptText}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          characters: { type: Type.ARRAY, items: { type: Type.STRING } },
          locations: { type: Type.ARRAY, items: { type: Type.STRING } },
          props: { type: Type.ARRAY, items: { type: Type.STRING } },
          costumes: { type: Type.ARRAY, items: { type: Type.STRING } },
          summary: { type: Type.STRING },
        },
        required: ["characters", "locations", "props", "costumes", "summary"],
      },
    },
  });
  return JSON.parse(response.text || "{}");
};

// 2. Shot List Generation Logic
export const generateShotList = async (sceneDescription: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Generate a professional shot list for this scene: ${sceneDescription}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            shotNumber: { type: Type.NUMBER },
            type: { type: Type.STRING }, // e.g. Close-up, Wide
            description: { type: Type.STRING },
            motivation: { type: Type.STRING },
          },
          required: ["shotNumber", "type", "description", "motivation"],
        },
      },
    },
  });
  return JSON.parse(response.text || "[]");
};