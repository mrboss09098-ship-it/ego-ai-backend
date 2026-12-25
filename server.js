

import express from "express";
import OpenAI from "openai";
import cors from "cors";

const app = express();

app.use(cors({ origin: true }));
app.use(express.json());

const PORT = process.env.PORT || 3000;

// The OpenAI client throws without a key, so only create it when one is set.
const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

if (!openai) {
  console.warn("OPENAI_API_KEY is not set: /chat will return 503");
}

app.get("/", (req, res) => {
  res.json({
    message: "EGO AI Backend is running!",
    status: "success",
  });
});

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        error: "Message is required",
      });
    }

    if (!openai) {
      return res.status(503).json({
        error: "OPENAI_API_KEY is not set",
      });
    }

    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: message,
    });

    res.json({
      reply: response.output_text,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "AI response failed",
    });
  }
});

app.listen(PORT, () => {
  console.log(`EGO AI running on port ${PORT}`);
});
