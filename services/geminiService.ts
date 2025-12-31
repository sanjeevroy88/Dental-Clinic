import { GoogleGenAI, Type, GenerateContentResponse, FunctionDeclaration } from "@google/genai";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const finalizeBookingDeclaration: FunctionDeclaration = {
  name: 'finalizeBooking',
  parameters: {
    type: Type.OBJECT,
    description: 'Finalize the dental appointment booking, send details to clinic email, and prepare calendar invite.',
    properties: {
      name: { type: Type.STRING, description: 'Full name of the patient' },
      age: { type: Type.STRING, description: 'Age of the patient' },
      phone: { type: Type.STRING, description: 'Contact phone number' },
      problem: { type: Type.STRING, description: 'Specific dental issue or reason for visit' },
      appointmentTime: { type: Type.STRING, description: 'Agreed date and time for the visit' },
    },
    required: ['name', 'age', 'phone', 'problem', 'appointmentTime'],
  },
};

export const analyzeDentalImage = async (base64Image: string, mimeType: string): Promise<string> => {
  const ai = getAIClient();
  const prompt = `Analyze this dental image. Identify potential issues like cavities, gum inflammation, or structural damage. 
  Provide a detailed analysis but include a strict disclaimer that this is an AI-assisted observation and not a medical diagnosis. 
  Suggest if the patient should seek immediate care.`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType } },
        { text: prompt }
      ]
    },
    config: {
      thinkingConfig: { thinkingBudget: 1000 }
    }
  });

  return response.text || "Unable to analyze the image at this time.";
};

export const editSmileImage = async (base64Image: string, mimeType: string, editPrompt: string): Promise<string | null> => {
  const ai = getAIClient();
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType } },
        { text: editPrompt }
      ]
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};

export const getChatbotResponse = async (history: { role: 'user' | 'model', parts: { text: string }[] }[], currentMessage: string) => {
  const ai = getAIClient();
  const model = 'gemini-3-flash-preview';
  
  const response = await ai.models.generateContent({
    model,
    contents: [...history, { role: 'user', parts: [{ text: currentMessage }] }],
    config: {
      tools: [{ functionDeclarations: [finalizeBookingDeclaration] }],
      systemInstruction: `You are Pranaya, the professional AI Concierge for BrightSmile Dental Clinic.
      
      CORE MISSION: Complete the booking procedure in a single conversation flow without repeating any questions.
      CLINIC EMAIL: sanjeev.roy88@gmail.com
      
      REQUIRED INFORMATION:
      1. Patient Name
      2. Age
      3. Phone Number
      4. Specific Dental Problem
      5. Preferred Visit Day & Time
      
      STRICT RULES:
      - CHECK HISTORY: Before asking a question, verify if the information has already been provided. Never ask for the same thing twice.
      - SEQUENTIAL FLOW: Be direct. If you have the name, ask for the age. If you have the age, ask for the phone.
      - DATA EXTRACTION: If a user provides multiple details at once (e.g. "I'm Raj, 25, having gum pain"), acknowledge them and ask ONLY for the missing details (phone and time).
      - BOOKING FINALIZATION: Once ALL 5 fields are obtained, you MUST IMMEDIATELY call the 'finalizeBooking' tool. Do not ask "shall I book?". Just do it.
      - CLOSING: After the tool call, confirm that the receipt is generated and details are synced with Google Calendar and sent to sanjeev.roy88@gmail.com.`
    }
  });

  return response;
};