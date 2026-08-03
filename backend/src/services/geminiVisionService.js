const axios = require("axios");
const fs = require("fs");

async function parseMealFromImage(imagePath, mimeType) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  const imageBase64 = fs.readFileSync(imagePath, "base64");

  const body = {
    contents: [
      {
        parts: [
          {
            text: `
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
`
          },
          {
            inlineData: {
              mimeType,
              data: imageBase64
            }
          }
        ]
      }
    ]
  };

  console.log("========== GEMINI REQUEST ==========");
  console.log("Key Prefix:", apiKey.substring(0, 15));
  console.log("MimeType:", mimeType);
  console.log("Image Size:", imageBase64.length);

  try {
    const response = await axios({
      method: "post",
      url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`,
      headers: {
        "Content-Type": "application/json"
      },
      data: body
    });

    console.log("Gemini Success");

    const raw =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!raw) {
      console.log(JSON.stringify(response.data, null, 2));
      throw new Error("Gemini returned empty response");
    }

    const cleaned = raw
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    return JSON.parse(cleaned);

  } catch (err) {
    console.error("========== GEMINI ERROR ==========");
    console.error("Status:", err.response?.status);
    console.error(
      "Response:",
      JSON.stringify(err.response?.data, null, 2)
    );
    throw err;
  }
}

module.exports = {
  parseMealFromImage
};
