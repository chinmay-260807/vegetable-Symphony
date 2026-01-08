
import { GoogleGenAI, Type } from "@google/genai";
import { PerformanceStats } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const getConductorFeedback = async (veggies: string[]): Promise<Partial<PerformanceStats>> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a whimsical and funny "Conductor's Review" for a musical performance using these vegetables: ${veggies.join(", ")}. Return a JSON object with a 'title' for the symphony and a 'conductorReview' paragraph. Be absurd, joyful, and creative.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            conductorReview: { type: Type.STRING }
          },
          required: ["title", "conductorReview"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      title: "The Garden Goulash Concerto",
      conductorReview: "A bit muddy in the middle, but the carrots really brought the crunch! 8/10."
    };
  }
};
