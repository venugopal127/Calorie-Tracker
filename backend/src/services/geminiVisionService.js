const axios = require("axios");
const fs = require("fs");

async function parseMealFromImage(imagePath, mimeType) {
  const imageBase64 = fs.readFileSync(imagePath, "base64");
console.log(
  "API Key Prefix:",
  process.env.GEMINI_API_KEY?.substring(0, 20)
);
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

  // ✅ Define the request body
  const body = {
    contents: [
      {
        parts: [
          {
            text: prompt
          },
          {
            inlineData: {
              mimeType: mimeType,
              data: imageBase64
            }
          }
        ]
      }
    ]
  };

  try {
    console.log("MimeType:", mimeType);
console.log("Image Base64 Length:", imageBase64.length);
console.log("API Key Exists:", !!process.env.GEMINI_API_KEY);
    const response = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent",
      body,
      {
        headers: {
          "Content-Type": "application/json",
          "X-goog-api-key": process.env.GEMINI_API_KEY
        }
      }
    );

    const raw = response.data.candidates[0].content.parts[0].text;

    const cleaned = raw
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    return JSON.parse(cleaned);

  } catch (err) {
  console.error("========== GEMINI ERROR ==========");
  console.error("Status:", err.response?.status);
  console.error("Headers:", err.response?.headers);
  console.error(
    "Response:",
    JSON.stringify(err.response?.data, null, 2)
  );
  console.error("Message:", err.message);
  throw err;
}
}

module.exports = { parseMealFromImage };
