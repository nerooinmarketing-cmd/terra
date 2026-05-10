import type { Handler } from "@netlify/functions";
import { GoogleGenAI } from "@google/genai";

export const handler: Handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  try {
    let text = "";
    try {
      const body = event.body ? JSON.parse(event.body) : {};
      text = typeof body.text === "string" ? body.text : "";
    } catch {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ es: "", fr: "", error: "Invalid JSON" }),
      };
    }

    if (!text) {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ es: "", fr: "" }),
      };
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("Missing GEMINI_API_KEY");
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ es: "", fr: "", error: "Server misconfigured" }),
      };
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Translate the following English text into Spanish and French. 
      Return ONLY a valid JSON object with 'es' and 'fr' keys containing the translations. Do not include markdown formatting like \`\`\`json.
      Text: "${text}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    if (response.text) {
      let cleanText = response.text.trim();
      if (cleanText.startsWith("```json")) {
        cleanText = cleanText.replace(/```json\n?/, "").replace(/```$/, "").trim();
      } else if (cleanText.startsWith("```")) {
        cleanText = cleanText.replace(/```\n?/, "").replace(/```$/, "").trim();
      }

      const result = JSON.parse(cleanText) as { es?: string; fr?: string };
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          es: result.es ?? "",
          fr: result.fr ?? "",
        }),
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ es: "", fr: "" }),
    };
  } catch (error) {
    console.error("Translation error:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ es: "Error", fr: "Error" }),
    };
  }
};
