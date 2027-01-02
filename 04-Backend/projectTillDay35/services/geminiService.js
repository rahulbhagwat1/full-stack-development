
import gemini from "../config/gemini.js";

export const geminiResponse = async ({ model, message }) => {

    const response = await gemini.models.generateContent({
        model: model,

        systemInstruction: message.systemInstruction,

        contents: message.contents
    });

    const aiReply = response.text;

    const promptTokens =
        response.usageMetadata?.promptTokenCount ?? 0;

    const completionTokens =
        response.usageMetadata?.candidatesTokenCount ?? 0;

    return {
        aiReply,
        usage: {
            promptTokens,
            completionTokens,
            totalTokens: promptTokens + completionTokens
        }
    };
};
