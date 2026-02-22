const axios = require("axios");
const fs = require("fs");

async function parseMealFromImage(imagePath, mimeType) {
  const apiKey = process.env.GEMINI_API_KEY;

  const imageBase64 = fs.readFileSync(imagePath, {
    encoding: "base64"
  });

  const prompt = `
Extract structured meal data from this image.

Return JSON ONLY in this format:

{
  "meal_type": "Breakfast | Lunch | Dinner | Snacks",
  "date": "YYYY-MM-DD",
  "items": [
    {
      "food_name": "string",
      "quantity": "string",
      "calories": number,
      "protein": number,
      "carbs": number,
      "fat": number
    }
  ]
}
`;

  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: mimeType,   // ✅ now coming from route
                data: imageBase64
              }
            }
          ]
        }
      ]
    }
  );

  const raw = response.data.candidates[0].content.parts[0].text;

  const cleaned = raw
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(cleaned);
}

module.exports = { parseMealFromImage };