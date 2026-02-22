const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const { Meal, FoodEntry, Goal } = require("../models");
const { parseMealFromText, generateGoalSuggestion, answerNutritionQuestion } = require("../services/geminiService");

router.post("/", auth, async (req, res) => {
  try {
    const user = req.user;
    const { message } = req.body;

    console.log("Incoming message:", message);

    // 1️⃣ Parse intent
    const parsed = await parseMealFromText(message);
    console.log("Parsed intent:", parsed);

    if (!parsed || !parsed.intent) {
      return res.json({ reply: "I couldn't understand that." });
    }

    /* ==============================
       LOG MEAL
    ============================== */
    if (parsed.intent === "log_meal") {
      if (!parsed.data?.meal_type || !parsed.data?.items?.length) {
        return res.json({ reply: "I couldn't detect a valid meal." });
      }

      const meal = await Meal.create({
        user_id: user.id,
        meal_type: parsed.data.meal_type,
        date: parsed.data.date
      });

      for (const item of parsed.data.items) {
        await FoodEntry.create({
          meal_id: meal.id,
          user_id: user.id,
          ...item
        });
      }

      return res.json({ reply: `✅ ${parsed.data.meal_type} logged successfully!` });
    }

    /* ==============================
       TODAY SUMMARY
    ============================== */
    if (parsed.intent === "get_today_summary") {
      const today = new Date().toISOString().split("T")[0];

      const meals = await Meal.findAll({
        where: { user_id: user.id, date: today },
        include: FoodEntry
      });

      const consumed = meals.reduce((sum, meal) => 
        sum + meal.FoodEntries.reduce((inner, entry) => inner + (entry.calories || 0), 0)
      , 0);

      return res.json({ reply: `📊 Today you consumed ${consumed} kcal.` });
    }

    /* ==============================
       CHECK GOAL
    ============================== */
    if (parsed.intent === "check_goal") {
      const goal = await Goal.findOne({ where: { user_id: user.id } });
      if (!goal) return res.json({ reply: "You haven't set a goal yet." });
      return res.json({ reply: `🎯 Your daily calorie goal is ${goal.daily_calorie_target} kcal.` });
    }

    /* ==============================
       GOAL SUGGESTION
    ============================== */
    if (parsed.intent === "goal_suggestion") {
  const today = new Date().toISOString().split("T")[0];

  const meals = await Meal.findAll({
    where: { user_id: user.id, date: today },
    include: FoodEntry
  });

  const consumed = meals.reduce((sum, meal) => 
    sum + meal.FoodEntries.reduce((inner, entry) => inner + (entry.calories || 0), 0)
  , 0);

  const goal = await Goal.findOne({ where: { user_id: user.id } });
  if (!goal) return res.json({ reply: "Please set your calorie goal first." });

  const remaining = goal.daily_calorie_target - consumed;
  if (remaining <= 0) return res.json({ reply: "🎉 You've already reached your calorie goal!" });

  // Pass user message and meal type
  const suggestion = await generateGoalSuggestion({
    goal: goal.daily_calorie_target,
    consumed,
    remaining,
    userMessage: message,
    mealType: parsed.data?.meal_type || "Meal"
  });

  console.log("Goal suggestion:", suggestion);
  return res.json({ reply: suggestion });
}

    /* ==============================
       NUTRITION QUESTION
    ============================== */
    if (parsed.intent === "nutrition_question") {
      const answer = await answerNutritionQuestion(message);
      return res.json({ reply: answer });
    }

    return res.json({ reply: "I couldn't understand that." });

  } catch (err) {
    console.error("Chat error:", err);
    return res.status(500).json({ reply: "Something went wrong." });
  }
});

module.exports = router;