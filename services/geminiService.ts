
import { GoogleGenAI } from "@google/genai";

const apiKey = import.meta.env?.VITE_API_KEY;

if (!apiKey) {
  throw new Error("VITE_API_KEY environment variable not set in .env file");
}

export const ai = new GoogleGenAI({ apiKey });
