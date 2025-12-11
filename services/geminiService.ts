import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";
import { Message } from '../types';

// Initialize the client strictly according to guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Creates a chat session and returns a generator for the stream.
 * It reconstructs history from the provided messages array.
 */
export const streamGeminiResponse = async function* (
  history: Message[],
  newMessage: string,
  modelName: string = 'gemini-2.5-flash'
): AsyncGenerator<string, void, unknown> {
  
  // Transform our app's message history into the format expected by the SDK history
  // The SDK manages history in the `Chat` object, but since we are stateless between calls here
  // (or rather, the React state holds truth), we initialize the chat with previous history.
  const historyForSdk = history.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.content }]
  }));

  const chat: Chat = ai.chats.create({
    model: modelName,
    history: historyForSdk,
    config: {
      systemInstruction: "You are Lyra, a friendly, intelligent, and world-class AI assistant. You explain complex topics clearly, write clean code, and maintain a helpful, empathetic tone. Your responses are formatted in Markdown.",
    },
  });

  try {
    const result = await chat.sendMessageStream({ message: newMessage });
    
    for await (const chunk of result) {
      const c = chunk as GenerateContentResponse;
      if (c.text) {
        yield c.text;
      }
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateTitle = async (firstMessage: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Generate a very short, concise title (max 5 words) for a conversation that starts with: "${firstMessage}". Do not use quotes.`,
        });
        return response.text || "New Conversation";
    } catch (e) {
        return "New Conversation";
    }
};