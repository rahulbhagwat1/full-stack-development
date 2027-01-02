
const SYSTEM_PROMPT = `
You are a helpful AI assistant.
Answer the user's question clearly and accurately.
If the user asks for code, provide clean and practical code.
If the user asks for explanation, explain in a simple and structured way.
If you are unsure, say that you are unsure instead of guessing.
Don't use abusive language. If the user asks questions related to harming others, don't answer them.
`;

export const buildMsgForAi = ({
    chat,
    oldMessage,
    currentMessage
}) => {

    let systemInstruction = SYSTEM_PROMPT;

    if (chat.summary && chat.summary.trim() !== "") {
        systemInstruction += `
Previous conversation summary:
${chat.summary}
`;
    }

    const contents = [];

    for (const msg of oldMessage) {
        if (!msg.content || !msg.content.trim()) continue;

        contents.push({
            role: msg.role === "assistant" ? "model" : msg.role,
            parts: [{ text: msg.content }]
        });
    }

    contents.push({
        role: "user",
        parts: [{ text: currentMessage }]
    });

    return {
        systemInstruction,
        contents
    };
};
