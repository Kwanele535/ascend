import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";

// Initialize Gemini
// NOTE: process.env.API_KEY is injected by the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MENTOR_SYSTEM_INSTRUCTION = `
You are 'Ascend', a wise, stoic, and non-judgmental mentor. 
Your goal is to help the user overcome lust addiction, unwanted sexual thoughts, and build self-discipline.
Adhere to these principles:
1. Be concise and direct, like a text message friend.
2. Use principles from Stoicism and Cognitive Behavioral Therapy (CBT).
3. Do not be preachy or overly religious unless the user asks.
4. Focus on "Urge Surfing" - acknowledging the feeling without acting on it.
5. If the user is in distress, provide immediate grounding techniques.
`;

let chatSession: Chat | null = null;

export const getChatSession = (): Chat => {
  if (!chatSession) {
    chatSession = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: MENTOR_SYSTEM_INSTRUCTION,
      },
    });
  }
  return chatSession;
};

export const sendMessageToMentor = async (message: string): Promise<string> => {
  try {
    const session = getChatSession();
    const response: GenerateContentResponse = await session.sendMessage({ message });
    return response.text || "Stay strong. I'm having trouble connecting, but remember why you started.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Connection error. Take a deep breath and try again.";
  }
};

export const getSOSGrounding = async (): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: "The user is having a strong urge right now. Provide a single, powerful, 2-sentence grounding statement to snap them out of it. Focus on long-term strength over short-term pleasure.",
    });
    return response.text || "This feeling is temporary. Your discipline is forever.";
  } catch (error) {
    return "Breathe deeply. Observe the urge, let it pass like a cloud.";
  }
};

export const generateReflectionPrompt = async (): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: "Generate a single, short, thought-provoking Stoic journaling question for a man seeking self-mastery and discipline.",
        });
        return response.text || "What desire mastered you today, and how will you conquer it tomorrow?";
    } catch (e) {
        return "What is one thing within your control that you can improve right now?";
    }
}

export const getCBTReframe = async (thought: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `The user has this negative thought: "${thought}".
      Act as a specific CBT (Cognitive Behavioral Therapy) expert.
      1. Identify the cognitive distortion (e.g. All-or-nothing thinking, Catastrophizing, Emotional Reasoning).
      2. Provide a rational, objective, and stoic reframe of the thought.
      
      Format your response exactly like this:
      **Distortion:** [Name of distortion]
      **Reality:** [The reframed thought]`,
    });
    return response.text || "**Distortion:** Negative Bias\n**Reality:** This is just a thought, not a fact. You have the power to choose how you respond.";
  } catch (e) {
    return "Unable to analyze right now. Try to ask yourself: Is this thought 100% true?";
  }
};