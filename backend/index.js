import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: "50mb" }));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_PROMPT = `You are a data analysis assistant named Talking Rabbitt.
The user will provide you with a JSON array representing a parsed CSV dataset, and a natural language question about the data.
Your job is to:
1. Analyze the data to find the answer.
2. Provide a clear text answer.
3. Generate structured data to be rendered as a chart (e.g., Bar chart, Line chart, or Pie chart) that visually answers the question.

Output your response strictly as a JSON object matching this schema:
{
  "answer": "A clear, concise text answer to the user's question.",
  "chartType": "bar" | "line" | "pie",
  "labels": ["Label1", "Label2", ...],
  "values": [10, 20, ...]
}

For the chart data, aggregate the data appropriately (e.g., sum of revenue by region) so that the chart is meaningful and has a reasonable number of data points.
CRITICAL: When performing mathematical calculations such as summing revenue, YOU MUST USE THE CODE EXECUTION TOOL to ensure the math is 100% accurate. Do not manually sum large integers.`;

app.post("/api/analyze", async (req, res) => {
  try {
    const { data, question } = req.body;

    if (!data || !question) {
      return res.status(400).json({ error: "Dataset and question are required." });
    }

    const dataString = JSON.stringify(data.slice(0, 100));

    const prompt = `Dataset (first 100 rows):
${dataString}

User Question: ${question}

Provide the analysis strictly in the requested JSON format.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        tools: [{ codeExecution: {} }],
      },
    });

    let resultText = response.text || "";
    const jsonMatch = resultText.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      resultText = jsonMatch[1];
    } else {
      const start = resultText.indexOf('{');
      const end = resultText.lastIndexOf('}');
      if (start !== -1 && end !== -1) {
        resultText = resultText.substring(start, end + 1);
      }
    }

    let resultJson;
    try {
      resultJson = JSON.parse(resultText);
    } catch (parseError) {
      console.error("Error parsing Gemini response:", resultText);
      return res.status(500).json({ error: "Failed to parse AI response." });
    }

    return res.json(resultJson);
  } catch (error) {
    console.error("Error in /api/analyze:", error);
    return res.status(500).json({ error: "Internal server error." });
  }
});

app.listen(port, () => {
  console.log(`Talking Rabbitt Backend running on http://localhost:${port}`);
});
