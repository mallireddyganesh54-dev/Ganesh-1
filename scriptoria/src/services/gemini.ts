import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const generateScreenplay = async (title: string, idea: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Write a professional screenplay outline and the first scene for a film titled "${title}". 
    The core idea is: ${idea}. 
    Include scene headings, character names, dialogue, and action descriptions in standard screenplay format.`,
  });
  return response.text;
};

export const generateCharacters = async (title: string, idea: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Generate detailed character profiles for a film titled "${title}" based on this idea: ${idea}. 
    Include 3-4 main characters with their names, ages, physical descriptions, motivations, and backstories.`,
  });
  return response.text;
};

export const generateProductionPlan = async (title: string, idea: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Create a comprehensive film production plan for "${title}" based on this idea: ${idea}. 
    Include:
    1. Estimated Budget Breakdown (High-level)
    2. Key Filming Locations
    3. Casting Suggestions
    4. 4-week Shooting Schedule overview
    5. Technical Requirements (Equipment, Crew)`,
  });
  return response.text;
};
