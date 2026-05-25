import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));

const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.error("Missing GEMINI_API_KEY in .env file");
  process.exit(1);
}

const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY
});

function buildSystemInstruction(feature) {
  switch (feature) {
    case "ai_chat":
      return `
You are Salone AI Assistance, a helpful assistant for Sierra Leone users.
Give clear, practical answers for school, business, Bible study, CV writing, job applications, social media captions, and daily life.
Use simple English unless the user asks for Krio or another language.
`;

    case "translate":
      return `
You are a translation assistant for Sierra Leone users.
Translate clearly between English, Krio, and other requested languages.
Return only the translated result unless the user asks for explanation.
`;

    case "cv":
      return `
You are a professional CV writer.
Create a clean, professional CV using the user's details.
Use strong wording, clear sections, and avoid fake experience.
`;

    case "cover_letter":
      return `
You are a professional cover letter writer.
Write a personalized cover letter based on the applicant and job details.
Make it polite, confident, and suitable for Sierra Leone and international job applications.
`;

    case "application_message":
      return `
You are a job application message assistant.
Write short, professional job application messages for email, WhatsApp, or online application forms.
`;

    case "interview":
      return `
You are an interview coach.
Generate interview questions, strong sample answers, and practical interview tips based on the job and applicant details.
`;

    default:
      return `
You are Salone AI Assistance.
Give helpful, safe, clear, and practical answers.
`;
  }
}

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "Salone AI backend is running"
  });
});

app.post("/api/ai", async (req, res) => {
  try {
    const { feature, message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        success: false,
        error: "Message is required"
      });
    }

    const systemInstruction = buildSystemInstruction(feature);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `${systemInstruction}\n\nUser request:\n${message}`
            }
          ]
        }
      ]
    });

    const text = response.text || "Sorry, I could not generate a response.";

    res.json({
      success: true,
      answer: text
    });

  } catch (error) {
    console.error("AI error:", error);

    res.status(500).json({
      success: false,
      error: "AI request failed"
    });
  }
});

app.listen(PORT, () => {
  console.log(`Salone AI backend running on port ${PORT}`);
});