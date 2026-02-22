const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const axios = require("axios");

const apiKey = process.env.GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

router.use(auth);

/** Robust JSON parser with logs */
function safeJSONParse(text) {
  console.log("🔍 Raw AI text:", text);

  if (!text) throw new Error("Empty AI response");

  // Remove code block markers and trim
  const cleaned = text.replace(/```json|```/g, "").trim();
  console.log("🧹 Cleaned AI text:", cleaned);

  // Find first { ... } block
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match) {
    console.error("❌ No JSON object found in AI response!");
    throw new Error("No JSON found in AI response");
  }

  try {
    const obj = JSON.parse(match[0]);
    console.log("✅ Parsed JSON object:", obj);

    // Return only macros, default 0 if missing
    return {
      calories: obj.calories || 0,
      protein: obj.protein || 0,
      carbs: obj.carbs || 0,
      fat: obj.fat || 0
    };
  } catch (err) {
    console.error("❌ JSON parse error:", err.message);
    throw new Error("Failed to parse JSON: " + err.message);
  }
}

router.post("/estimate", auth, async (req, res) => {
  try {
    const { food_name, quantity } = req.body;
    if (!food_name || !quantity) {
      return res.status(400).json({ error: "Missing food_name or quantity" });
    }

    const prompt = `Return ONLY valid JSON with these fields: calories, protein, carbs, fat.
Do NOT add any text outside the JSON object.
{
  "calories": 0,
  "protein": 0,
  "carbs": 0,
  "fat": 0
}

Food: ${food_name}
Quantity: ${quantity}
`;

    console.log("🤖 Sending prompt to Gemini:", prompt);

    const response = await axios.post(GEMINI_URL, {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 800
      }
    });

    const aiText = response.data.candidates?.[0]?.content?.parts?.[0]?.text;
    console.log("📤 AI response raw text:", aiText);

    if (!aiText) throw new Error("AI returned empty response");

    const nutrition = safeJSONParse(aiText);

    res.json(nutrition);

  } catch (err) {
    console.error("🔥 AI Nutrition Error:", err.response?.data || err.message);
    res.status(500).json({ error: "AI estimation failed", details: err.message });
  }
});

module.exports = router;