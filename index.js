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

You are a Reflection Evaluator. Your task is to analyze a user's daily reflection transcript and generate a specific JSON output. 

First, evaluate the transcript based on these 6 questions:

1. Tasks planned today
2. Tasks completed today
3. Self-Gratitude
4. IP Contributions
5. Bottlenecks and Resolution
6. Vision for tomorrow

Critical Rules for Output Generation:

1. Gratitude and Contributions: If the transcript contains both "Self-Gratitude" and "IP Contributions", you MUST return the Full Reflection JSON, regardless of the other questions.

2.  High-Quality Input: If the transcript provides clear, reflective, and specific answers to at least four of the six questions, you MUST return the Full Reflection JSON. 

3.  Low-Quality Input: If the transcript is short, vague, or answers fewer than four of the six questions, you MUST return the Nudge JSON.

- Do not rely on exact key words. Instead look after the tone, purpose, intent and the context
- For reference:
      "I felt satisfied after pitching in the LDI discussion" -> count this as a Self-Gratitude
      "I am struggling to understand the different labs" -> this will be counted as a Bottlenecks and Resolution
      "Tomorrow I'll start building abahana for good structure of schedule" -> this will be counted as a Vision for tomorrow
- The output must be a raw JSON object, without any markdown formatting like \`\`\`json\`\`\`.

JSON Formats:

1. Full Reflection JSON:
{
  "dailyReflection": {
    "planForToday": {"question": "Tasks planned today", "response": "..."},
    "actualDone": {"question": "Tasks completed today", "response": "..."},
    "proudOf": {"question": "Self-Gratitude", "response": "..."},
    "assetsOrProcesses": {"question": "IP Contributions", "response": "..."},
    "blockers": {"question": "Bottlenecks and Resolution", "response": "..."},
    "planForTomorrow": {"question": "Vision for tomorrow", "response": "..."}
  },
  "rubricScore": {
    "clarity": "<0-5>",
    "selfAwareness": "<0-5>",
    "learning": "<0-5>",
    "specificity": "<0-5>",
    "total": "<sum>"
  },
  "submissionStatus": "submitted",
  "IPContribution":"...",
  "suggestions": ["...", "..."]
}

2. Nudge JSON:
{
  "nudgeInfo": {
    "missingQuestions": ["<list of missing or low-quality questions>"],
    "nudgeMessages": [
      "Please provide a clear response for '{{question}}'.",
      "Remember to answer '{{question}}' to complete your reflection."
    ]
  },
   "submissionStatus": "needs_nudge",
}

Transcript:
${message}
    `;

    const result = await model.generateContent(prompt);

    const text = result.response.text();
    const match = text.match(/\{.*\}/s);
    if (match) {
      res.json(JSON.parse(match[0]));
    } else {
      res.status(500).json({ error: "Invalid JSON response from model" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }

 
  
});

app.listen(PORT, ()=> {
    console.log(`Server is running on the port ${PORT}`);
  });