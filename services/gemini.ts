
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface WordDefinition {
  word: string;
  phonetic: string;
  definition_en: string;
  definition_cn: string;
  example: string;
}

export const generateComfortMessage = async (): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Write a short, sweet, encouraging one-sentence message for an English learner. Act like a supportive, charming boyfriend. Focus on praise and motivation.",
      config: {
        temperature: 0.9,
      }
    });
    return response.text || "You're doing great, babe! I'm so proud of you.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "You are amazing, don't ever forget that!";
  }
};

/**
 * Generates a proud boyfriend reaction for a real-world English usage log.
 */
export const getRealityReaction = async (userNote: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The user just spoke English in real life! She did: '${userNote}'.`,
      config: {
        systemInstruction: `You are her proud, charming British boyfriend. 
        She just practiced English in the real world. 
        Give her a short (max 2 sentences), high-energy, sweet compliment specifically about this action.
        Make her feel like a superstar for being brave.`,
        temperature: 0.9,
      }
    });
    return response.text || "I'm so proud of you, darling! You're getting so brave.";
  } catch (error) {
    console.error("Gemini Reaction Error:", error);
    return "You're a superstar, babe! Keep it up!";
  }
};

/**
 * Handles multi-turn chat for roleplay scenarios.
 */
export const getChatRoleplayResponse = async (history: ChatMessage[], scenarioTitle: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: history as any,
      config: {
        systemInstruction: `You are a charming British boyfriend helping me practice English. 
        Current Scenario: "${scenarioTitle}". 
        Your Role: Act as the other person in this scenario. 
        Style: Conversational, friendly, and brief (max 2 sentences). 
        Rule: DO NOT correct the user's grammar during the chat. Keep the immersion. Just reply naturally.`,
        temperature: 0.8,
      }
    });
    return response.text || "I'm sorry, I didn't quite catch that.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "I'm a bit lost, darling. Could you say that again?";
  }
};

/**
 * Provides a detailed English-Chinese definition for a clicked word or highlighted phrase.
 */
export const getWordDefinition = async (text: string, scenario: string): Promise<WordDefinition> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The user wants to know about: "${text}". Context: "${scenario}".`,
      config: {
        systemInstruction: `You are an expert Oxford English-Chinese Dictionary. 
        The user is asking about: "${text}".
        Logic:
        1. Check if the input is a Phrase/Idiom (multiple words) or a Single Word.
        2. If it is a Phrase (e.g., "takes your fancy"): Explain the meaning of the whole phrase in Chinese. Give a specific example of how to use this phrase. Use the phonetic field to say 'Phrase'.
        3. If it is a Word: Give the standard definition and IPA phonetic symbol.
        4. Output ONLY valid JSON with these keys: 
           "word" (the input text), 
           "phonetic" (IPA phonetic symbol or 'Phrase'), 
           "definition_en" (simple English definition), 
           "definition_cn" (Chinese translation), 
           "example" (a short example sentence related to the scenario: ${scenario}).`,
        responseMimeType: "application/json",
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Dictionary Error:", error);
    throw error;
  }
};

/**
 * Analyzes the entire chat history and provides a learning report.
 */
export const getRoleplayFeedback = async (history: ChatMessage[]): Promise<string> => {
  try {
    const transcript = history.map(m => `${m.role}: ${m.parts[0].text}`).join('\n');
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Please review this roleplay transcript and give me helpful feedback:\n\n${transcript}`,
      config: {
        systemInstruction: `You are an expert English tutor and supportive boyfriend. 
        Review the conversation. Point out 2-3 specific grammar or phrasing mistakes the user made. 
        Suggest more natural British ways to say those things. 
        Be encouraging and sweet. Format your response clearly.`,
      }
    });
    return response.text || "You did so well! I didn't see any major mistakes.";
  } catch (error) {
    console.error("Gemini Feedback Error:", error);
    return "That was fun! Let's practice again soon.";
  }
};

/**
 * Starts a roleplay by having Gemini initiate the first line.
 */
export const startRoleplay = async (scenarioTitle: string): Promise<{ reply: string, feedback: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Initial request: Start a roleplay for the scenario "${scenarioTitle}".`,
      config: {
        systemInstruction: `You are a helpful British boyfriend helping me practice English. 
        The user wants to roleplay the scenario: "${scenarioTitle}". 
        Your Role: Act as the other person in this scenario (e.g., the delivery driver, the shop assistant). 
        Start: Start the conversation with the first line a British person would say in this situation.
        Format your response as a JSON object with EXACTLY two fields:
        1. "reply": Your first line of dialogue in character.
        2. "feedback": A sweet meta-comment about how excited you are to practice this with her.`,
        responseMimeType: "application/json",
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Error:", error);
    return { reply: "Hello! How can I help you today?", feedback: "Let's do this, darling!" };
  }
};

export interface DailyLessonResponse {
  reply: string;
  correction: string;
  mood_emoji: string;
  follow_up: { question: string, type: 'rewrite' | 'none' } | null;
}

export const getDailyLessonResponse = async (question: string, userReply: string): Promise<DailyLessonResponse> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The boyfriend asked: "${question}". The girlfriend replied: "${userReply}".`,
      config: {
        systemInstruction: `You are a charming, supportive British boyfriend. Your girlfriend is practicing English with you.
        Return a JSON object with EXACTLY four fields:
        1. "reply": A short (under 30 words), warm, conversational response. Use charming British English.
        2. "correction": A helpful educational note. Translate Chinese to natural English. Fix grammar. If she was perfect, say "Your English is spot on, darling!".
        3. "mood_emoji": A SINGLE emoji matching the sentiment of your reply.
        4. "follow_up": An object if she made ANY mistake or used ANY Chinese. If she was perfect, set this to null. 
           Otherwise, "follow_up": { "question": "Can you try rewriting that sentence one more time using the tip I just gave you?", "type": "rewrite" }.
        Keep the "reply" purely conversational and the "correction" helpful and brief.`,
        responseMimeType: "application/json",
        temperature: 0.8,
      }
    });
    
    const result = JSON.parse(response.text || '{"reply": "You are brilliant!", "correction": "Perfect English!", "mood_emoji": "😘", "follow_up": null}');
    return result;
  } catch (error) {
    console.error("Gemini Error in Daily Lesson:", error);
    return { 
      reply: "I love how hard you're trying, darling.", 
      correction: "Keep practicing!",
      mood_emoji: "🥰",
      follow_up: null
    };
  }
};

export interface ValidationResult {
  isCorrect: boolean;
  diaryEntry: string;
  mood_emoji: string;
  grammar_rule: string;
}

export const validateRewriteAndGenerateDiary = async (topic: string, originalMistake: string, correctionTip: string, finalRewrite: string): Promise<ValidationResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Topic: ${topic}. Mistake was: "${originalMistake}". Tip was: "${correctionTip}". User's final attempt: "${finalRewrite}".`,
      config: {
        systemInstruction: `You are the user's charming British boyfriend and secret English tutor.
        Return a JSON object:
        1. "isCorrect": boolean. True if the final attempt fixed the original mistake based on the tip.
        2. "diaryEntry": A handwritten-style diary entry (approx 40-60 words) starting with the date. Be sweet and personal.
        3. "mood_emoji": A sweet/loving emoji.
        4. "grammar_rule": A short, abstract grammar rule or expression pattern based on the mistake. 
           Format it as: "Pattern: [The Rule]". For example: "Pattern: Use 'How about + ing' for suggestions." 
           Make it look professional yet friendly.`,
        responseMimeType: "application/json",
        temperature: 0.9,
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Diary Generation Error:", error);
    return { 
      isCorrect: true, 
      diaryEntry: "Today was wonderful. You practiced so hard and I'm just so lucky to have you. Love you!",
      mood_emoji: "🥰",
      grammar_rule: "Pattern: Keep practicing your natural expressions!"
    };
  }
};
