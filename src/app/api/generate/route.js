import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "dummy_key");

const FALLBACK_SENTENCES = [
  { english: "How have you been lately?", gujarati: "તમે અત્યારે કેમ છો?", category: "greetings", difficulty: "Beginner", explanation: "A common way to ask how someone is doing." },
  { english: "Could you please pass me the water?", gujarati: "શું તમે મહેરબાની કરીને મને પાણી આપી શકશો?", category: "shopping", difficulty: "Beginner", explanation: "A polite request at the table." },
  { english: "I'm looking for the nearest subway station.", gujarati: "હું નજીકનું સબવે સ્ટેશન શોધી રહ્યો છું.", category: "travel", difficulty: "Easy", explanation: "Useful for directions." },
  { english: "Let's catch up over coffee sometime.", gujarati: "ચાલો ક્યારેક કોફી પર મળીએ.", category: "casual chat", difficulty: "Medium", explanation: "Suggesting a friendly meeting." },
  { english: "I'll be a little late for the meeting today.", gujarati: "હું આજે મીટિંગ માટે થોડો મોડો આવીશ.", category: "office communication", difficulty: "Medium", explanation: "Professional update on delay." },
  { english: "What time does the store close?", gujarati: "દુકાન કેટલા વાગ્યે બંધ થાય છે?", category: "shopping", difficulty: "Beginner", explanation: "Asking for closing hours." },
  { english: "It was a pleasure meeting you.", gujarati: "તમને મળીને આનંદ થયો.", category: "professional communication", difficulty: "Easy", explanation: "Polite closing for a meeting." },
  { english: "I'm sorry, I didn't catch that.", gujarati: "માફ કરશો, મને સમજાયું નહીં.", category: "phone calls", difficulty: "Easy", explanation: "Asking someone to repeat themselves." },
  { english: "Where can I find a good restaurant?", gujarati: "મને સારું રેસ્ટોરન્ટ ક્યાં મળી શકે?", category: "travel", difficulty: "Beginner", explanation: "Asking for recommendations." },
  { english: "I need to recharge my phone.", gujarati: "મારે મારો ફોન રિચાર્જ કરવાની જરૂર છે.", category: "real-life situations", difficulty: "Easy", explanation: "Common daily need." },
  { english: "Could you help me with this bag?", gujarati: "શું તમે મને આ થેલીમાં મદદ કરી શકશો?", category: "shopping", difficulty: "Beginner", explanation: "Asking for physical help." },
  { english: "I have a reservation under the name Amit.", gujarati: "મારી અમિતના નામે બુકિંગ છે.", category: "travel", difficulty: "Easy", explanation: "Checking into a hotel or restaurant." },
  { english: "Let's discuss this in tomorrow's meeting.", gujarati: "ચાલો આની આવતીકાલની મીટિંગમાં ચર્ચા કરીએ.", category: "office communication", difficulty: "Medium", explanation: "Postponing a discussion." },
  { english: "I'm feeling a bit tired today.", gujarati: "મને આજે થોડો થાક લાગે છે.", category: "emotional expressions", difficulty: "Beginner", explanation: "Expressing a physical state." },
  { english: "Have a safe flight!", gujarati: "તમારી મુસાફરી સુરક્ષિત રહે!", category: "travel", difficulty: "Beginner", explanation: "Wishing someone well for travel." }
];

export async function POST(request) {
  try {
    const { difficulty, category, history } = await request.json();

    if (!process.env.GEMINI_API_KEY || 
        process.env.GEMINI_API_KEY === "" || 
        process.env.GEMINI_API_KEY === "your_gemini_api_key_here") {
      
      const fallback = FALLBACK_SENTENCES[Math.floor(Math.random() * FALLBACK_SENTENCES.length)];
      return NextResponse.json({ ...fallback, isDemo: true });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
      You are an expert English-Gujarati language teacher.
      Generate a unique, real-life, natural English sentence and its Gujarati translation.
      Difficulty Level: ${difficulty}
      Category: ${category}
      Requirements: Highly practical, natural (not robotic), contextual Gujarati.
      Do NOT repeat: ${history.slice(-10).join(", ")}
      Output format: JSON only {english, gujarati, category, difficulty, explanation}.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : text;
    const data = JSON.parse(jsonStr);

    return NextResponse.json(data);
  } catch (error) {
    console.error("AI Generation Error:", error);
    
    const isQuotaExceeded = error.message?.includes("429") || error.message?.includes("quota");
    const fallback = FALLBACK_SENTENCES[Math.floor(Math.random() * FALLBACK_SENTENCES.length)];
    
    return NextResponse.json({ 
      ...fallback, 
      isDemo: true,
      error: isQuotaExceeded ? "API Quota Exceeded. Using offline sentences." : "Something went wrong. Using offline content."
    });
  }
}
