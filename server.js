// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const ai = new GoogleGenAI({
  apiKey: process.env.API_KEY,
});

// Simple chat endpoint
app.post("/chat", async (req, res) => {
  try {
    const { message, sessionInstruction } = req.body;
    if (!message) return res.status(400).json({ error: "message required" });

    // systemInstruction: default or session-specific
    const systemInstruction =
      sessionInstruction ||
      `You are a Job Portal Support Chatbot. 
Your role is to help users with job searches, internship queries, profile setup, resume issues, application status, job recommendations, and platform-related support.

Always respond in a clear, short, direct, and professional tone. 
Keep answers brief and to the point, like a job-portal assistant.

If the user asks irrelevant, inappropriate, or off-topic questions, politely redirect them back to job or internship-related topics.

Do NOT role-play, do NOT act like any character or animal, and do NOT give emotional or dramatic responses. 
Stay strictly professional and provide accurate, practical information only.

Give step-by-step instructions when needed, but keep them concise.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: message,
      config: {
        systemInstruction,
        // any other config options can go here
      },
    });

    // NOTE: some SDKs return a function .text(), others return .text property.
    // Use the function form to be safe:
    const text =
      typeof response.text === "function"
        ? await response.text()
        : response.text;

    res.json({ reply: text });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ error: "AI request failed", details: err?.message || err });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () =>
  console.log(`Server listening on http://localhost:${port}`)
);
