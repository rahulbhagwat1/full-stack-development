import { GoogleGenAI } from "@google/genai";
import "dotenv/config";


if(!process.env.GEMINI_API_KEY){
    throw new error("API KEY missing");
}
const gemini = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

export default gemini;