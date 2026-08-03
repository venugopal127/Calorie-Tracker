// services/geminiService.js
const axios = require("axios");

// ============================
// Gemini API
// ============================
const apiKey = process.env.GEMINI_API_KEY;
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent";

// ============================
// Helper: Safe API Call with Retry
// ============================
async function callGeminiWithRetry(data, retries = 2) {
  try {
    const response = await axios.post(
      GEMINI_URL,
      data,
      {
        headers: {
          "Content-Type": "application/json",
          "X-goog-api-key": process.env.GEMINI_API_KEY
        }
      }
    );

    return response;

  } catch (err) {
    console.error("Gemini Error:",
      err.response?.status,
      JSON.stringify(err.response?.data, null, 2)
    );

    if (err.response?.status === 429 && retries > 0) {
      console.warn("Rate limited. Retrying in 2s...");
      await new Promise((res) => setTimeout(res, 2000));
      return callGeminiWithRetry(data, retries - 1);
    }

    throw err;
  }
}

// ============================
// Fallback Database for Realistic Meals (No Micros)
// ============================
const fallbackDB = {
  Breakfast: [
    { name: "Oats", qty: "50g", cal: 190, protein: 6, carbs: 33, fat: 4 },
    { name: "Banana", qty: "1", cal: 105, protein: 1.3, carbs: 27, fat: 0.3 },
    { name: "Boiled egg", qty: "1", cal: 78, protein: 6, carbs: 0.6, fat: 5 }
  ],
  Lunch: [
    { name: "Rice", qty: "100g", cal: 130, protein: 2.4, carbs: 28, fat: 0.3 },
    { name: "Chicken breast", qty: "100g", cal: 165, protein: 31, carbs: 0, fat: 3.6 }
  ],
  Dinner: [
    { name: "Paneer", qty: "100g", cal: 265, protein: 18, carbs: 6, fat: 20 },
    { name: "Mixed Veg", qty: "150g", cal: 75, protein: 3, carbs: 15, fat: 0.5 }
  ]
};

function pickTwoItems(mealType) {
  const items = fallbackDB[mealType] || [];
  return items.length < 2 ? items : items.slice(0, 2);
}

function formatLine(item) {
  return `• ${item.name} (${item.qty}) - ${item.cal} calories`;
}

function formatOption(items) {
  const total = items.reduce((sum, it) => sum + it.cal, 0);
  return `${items.map(formatLine).join("\n")}\n• Total: ${total} calories`;
}

function generateFallbackSuggestion(mealType) {
  const option1 = pickTwoItems(mealType);
  const option2 = pickTwoItems(mealType); // repeat for fallback
  return `Option 1:\n${formatOption(option1)}\n\nOption 2:\n${formatOption(option2)}`;
}

// ============================
// Validate AI Suggestion
// ============================
function isSuggestionComplete(text) {
  if (!text || typeof text !== "string") return false;
  const hasOpt1 = /Option\s*1\s*:/i.test(text);
  const hasOpt2 = /Option\s*2\s*:/i.test(text);
  const opt1Total = /Option\s*1[\s\S]*?Total\s*:\s*\d+/i.test(text);
  const opt2Total = /Option\s*2[\s\S]*?Total\s*:\s*\d+/i.test(text);
  return hasOpt1 && hasOpt2 && opt1Total && opt2Total;
}

// ============================
// 1️⃣ INTENT PARSER
// ============================
async function parseMealFromText(text) {
const prompt = `
You are an AI assistant inside a calorie tracking app.

Classify the user message and return JSON ONLY.

For any food items mentioned, ESTIMATE typical calories, protein, carbs, and fat based on the quantity provided. Use realistic nutrition values.

Return JSON in this exact format:

{
  "intent": "log_meal | get_today_summary | check_goal | goal_suggestion | nutrition_question",
  "data": {
    "meal_type": "Breakfast | Lunch | Dinner | Snacks | null",
    "date": "YYYY-MM-DD | null",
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
}

Message:
"${text}"
`;

  try {
    const response = await callGeminiWithRetry({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 4000 }
    });

    const raw = response.data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = raw.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleaned);
  } catch (err) {
    console.warn("Invalid AI JSON or rate-limited:", err.message || err);
    return { intent: null };
  }
}

// ============================
// 2️⃣ GOAL SUGGESTION GENERATOR
// ============================
async function generateGoalSuggestion({ user, goal, consumed, remaining, userMessage, mealType }) {
  const mealCaloriesBudget = Math.min(remaining, Math.floor(goal / 3));

  const prompt = `
You are a friendly nutrition assistant.

User daily calorie goal: ${goal} kcal
Consumed today: ${consumed} kcal
Meal type: ${mealType}
Remaining calories for this meal: ${mealCaloriesBudget} kcal
User current weight: ${user.current_weight || 0} ${user.weight_unit || 'kg'}
User goal weight: ${goal?.weight_goal || 0} ${user.weight_unit || 'kg'}
User request: "${userMessage}"

Give EXACTLY 2 realistic food options.
- Each option must have 2 food items
- Total calories must stay within remaining calories
- Format human readable like:
${generateFallbackSuggestion(mealType)}

STRICT FORMAT:
Option 1:
• Food (quantity) - calories
• Food (quantity) - calories
• Total: calories

Option 2:
• Food (quantity) - calories
• Food (quantity) - calories
• Total: calories

No extra text.
`;

  let suggestion;
  try {
    const response = await callGeminiWithRetry({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.5, maxOutputTokens: 4000 }
    });
    suggestion = response.data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  } catch (err) {
    console.warn("Error generating suggestion, using fallback.", err.message || err);
    suggestion = generateFallbackSuggestion(mealType);
  }

  if (!isSuggestionComplete(suggestion)) {
    console.warn("AI suggestion incomplete or failed, using fallback.");
    suggestion = generateFallbackSuggestion(mealType);
  }

  return suggestion;
}

// ============================
// 3️⃣ GENERAL NUTRITION / HEALTH QUESTION
// ============================
async function answerNutritionQuestion(message) {
  const prompt = `
You are a friendly nutrition and health assistant.

Answer the user's question in a human-readable, easy-to-understand format, using proper formatting (lists, headings, bullets) if needed.

Question: "${message}"
`;

  try {
    const response = await callGeminiWithRetry({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.5, maxOutputTokens: 4000 }
    });

    const text = response.data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    return text.trim() || "No answer available.";
  } catch (err) {
    console.warn("AI failed, returning default answer.", err.message || err);
    return "No answer available due to API limits.";
  }
}

module.exports = {
  parseMealFromText,
  generateGoalSuggestion,
  answerNutritionQuestion
};
