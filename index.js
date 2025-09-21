import express from "express";

import { GoogleGenerativeAI } from "@google/generative-ai";

import { configDotenv } from "dotenv";

configDotenv();
const PORT = 3000;

const app = express();
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

app.post("/reflect", async (req, res) => {
  try {
    const { message } = req.body;

    const prompt = `
You are a Reflection Evaluator. Use the transcript to extract answers for these 6 questions:

1. Tasks planned today
2. Tasks completed today
3. Proud accomplishments
4. Valuable assets or processes created
5. Blockers or challenges faced
6. Tasks to focus on tomorrow

Rules:
- Do not rely on exact key words. Instead look after the tone, purpose, intent and the context
- For reference:
      "I felt satisfied after pitching in the LDI discussion" -> count this as a proud accomplishments
      "I am struggling to understand the different labs" -> this will be counted as a blockers
      "Tomorrow I'll start building abahana for good structure of schedule" -> this will be counted as a plan for tomorrow
- Answers may or may not be direct. You still have to extract meanings from the transcript or sentences even if it is written differently or doesn't include keywords
- An answer is valid if it is clear, reflective, specific, and self-aware.
- If all answers are valid, return full daily reflection JSON with scores and suggestions.
- If any answer is missing or low-quality, return ONLY nudge JSON with human-friendly messages.
- Suggestions must reinforce strengths, highlight improvement areas, and provide actionable steps.
- The output must be a raw JSON object, without any markdown formatting like \`\`\`json\`\`\`.

Transcript:
${message}
    `;

    const result = await model.generateContent(prompt);

    res.json(JSON.parse(result.response.text()));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }

 
  
});

app.listen(PORT, ()=> {
    console.log(`Server is running on the port ${PORT}`);
  });