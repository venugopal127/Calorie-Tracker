const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const axios = require("axios");

router.use(auth);

// ----------------------------
// Safe JSON Parser
// ----------------------------
function safeJSONParse(text) {
  console.log("🔍 Raw AI text:", text);

  if (!text) {
    throw new Error("Empty AI response");
  }

  const cleaned = text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  console.log("🧹 Cleaned:", cleaned);

  const match = cleaned.match(/\{[\s\S]*\}/);

  if (!match) {
    throw new Error("No JSON object found");
  }

  return JSON.parse(match[0]);
}

// ----------------------------
// Estimate Nutrition
// ----------------------------
router.post("/estimate", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is missing"
      });
    }

    const { food_name, quantity } = req.body;

    if (!food_name || !quantity) {
      return res.status(400).json({
        error: "food_name and quantity are required"
      });
    }

    const prompt = `
Return ONLY valid JSON.

{
  "calories": number,
  "protein": number,
  "carbs": number,
  "fat": number
}

Estimate nutrition for:

Food: ${food_name}
Quantity: ${quantity}

Return JSON ONLY.
`;

    const body = {
      contents: [
        {
          parts: [
            {
              text: prompt
            }
          ]
        }
      ]
    };

    console.log("========== GEMINI REQUEST ==========");
    console.log("Key Prefix:", apiKey.substring(0, 15));
    console.log("Food:", food_name);
    console.log("Quantity:", quantity);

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

    const nutrition = safeJSONParse(raw);

    res.json({
      calories: nutrition.calories || 0,
      protein: nutrition.protein || 0,
      carbs: nutrition.carbs || 0,
      fat: nutrition.fat || 0
    });

  } catch (err) {
    console.error("========== GEMINI ERROR ==========");
    console.error("Status:", err.response?.status);
    console.error(
      "Response:",
      JSON.stringify(err.response?.data, null, 2)
    );

    res.status(500).json({
      error: "AI estimation failed",
      details: err.message
    });
  }
});

module.exports = router;
