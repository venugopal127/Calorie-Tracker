const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const { Meal, FoodEntry, Goal } = require("../models");
const { parseMealFromText, generateGoalSuggestion, answerNutritionQuestion } = require("../services/geminiService");

// ============================
// Helper: Default Meal Type by Time
// ============================
function getDefaultMealType() {
  const hour = new Date().getHours();
  if (hour < 11) return "Breakfast";
  if (hour < 16) return "Lunch";
  if (hour < 21) return "Dinner";
  return "Snacks";
}

// ============================
// POST /api/chat -> Process user messages
// ============================
router.post("/", auth, async (req, res) => {
  try {
    const user = req.user;
    const { message } = req.body;

    console.log("Incoming message:", message);

    // Parse intent
    const parsed = await parseMealFromText(message);
    

// 🔹 Temporary mock parsed intent
    console.log("Parsed intent:", JSON.stringify(parsed, null, 2));

    if (!parsed || !parsed.intent) {
      return res.json({ reply: "I couldn't understand that." });
    }

    // ==========================
    // LOG MEAL
    // ==========================
    if (parsed.intent === "log_meal") {
      
 let { meal_type, date, items } = parsed.data;
  
  // ✅ Defaults
  const validMealTypes = ["Breakfast","Lunch","Dinner","Snacks"];
  meal_type = validMealTypes.includes(meal_type) ? meal_type : getDefaultMealType();
  date = date || new Date().toISOString().split("T")[0];

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ reply: "No food items to log." });
  }

  let meal;
  try {
    meal = await Meal.findOne({ where: { user_id: user.id, meal_type, date } });
    if (!meal) {
      meal = await Meal.create({ user_id: user.id, meal_type, date });
    }
  } catch (mealErr) {
    console.error("Failed to find/create meal:", mealErr);
    return res.status(500).json({ reply: "Failed to create meal record" });
  }

  for (const item of items) {
    try {
  const entry = await FoodEntry.create({
    meal_id: meal.id,
    user_id: user.id,
    food_name: item.food_name || "Unknown",
    quantity: item.quantity || "",
    calories: Math.round(item.calories ?? 0),
    protein: parseFloat(item.protein ?? 0),
    carbs: parseFloat(item.carbs ?? 0),
    fat: parseFloat(item.fat ?? 0),
    micros: item.micros || {}
  });
  console.log("Saved FoodEntry:", entry.toJSON());
} catch (err) {
  console.error("FoodEntry creation failed:", err);
  return res.status(500).json({ reply: `Failed to log ${item.food_name}: ${err.message}` });
}
  }

  return res.json({ reply: `Meal logged successfully ✅ (ID: ${meal.id})` });
}
    // ==========================
    // TODAY SUMMARY
    // ==========================
    if (parsed.intent === "get_today_summary") {
      const today = new Date().toISOString().split("T")[0];
      const meals = await Meal.findAll({ where: { user_id: user.id, date: today }, include: FoodEntry });
      const consumed = meals.reduce(
        (sum, meal) => sum + meal.FoodEntries.reduce((inner, entry) => inner + (entry.calories || 0), 0),
        0
      );
      return res.json({ reply: `📊 Today you consumed ${consumed} kcal.` });
    }

    // ==========================
    // CHECK GOAL
    // ==========================
    if (parsed.intent === "check_goal") {
      const goal = await Goal.findOne({ where: { user_id: user.id } });
      if (!goal) return res.json({ reply: "You haven't set a goal yet." });
      return res.json({ reply: `🎯 Your daily calorie goal is ${goal.daily_calorie_target} kcal.` });
    }

    // ==========================
    // GOAL SUGGESTION
    // ==========================
    if (parsed.intent === "goal_suggestion") {
      const today = new Date().toISOString().split("T")[0];
      const meals = await Meal.findAll({ where: { user_id: user.id, date: today }, include: FoodEntry });
      const consumed = meals.reduce(
        (sum, meal) => sum + meal.FoodEntries.reduce((inner, entry) => inner + (entry.calories || 0), 0),
        0
      );
      const goal = await Goal.findOne({ where: { user_id: user.id } });
      if (!goal) return res.json({ reply: "Please set your calorie goal first." });

      const remaining = goal.daily_calorie_target - consumed;
      if (remaining <= 0) return res.json({ reply: "🎉 You've already reached your calorie goal!" });

      const suggestion = await generateGoalSuggestion({
        user,
        goal: goal.daily_calorie_target,
        consumed,
        remaining,
        userMessage: message,
        mealType: parsed.data?.meal_type || "Meal",
      });

      return res.json({ reply: suggestion });
    }

    // ==========================
    // NUTRITION QUESTION
    // ==========================
    if (parsed.intent === "nutrition_question") {
      const answer = await answerNutritionQuestion(message);
      return res.json({ reply: answer });
    }

    return res.json({ reply: "I couldn't understand that." });
  } catch (err) {
    console.error("Chat error:", err);
    return res.status(500).json({ reply: `Something went wrong: ${err.message}` });
  }
});
module.exports = router;