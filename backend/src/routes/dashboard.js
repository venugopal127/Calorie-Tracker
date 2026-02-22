const express = require("express");
const router = express.Router();
const { Op } = require("sequelize");
const auth = require("../middlewares/auth");
const { User, Meal, FoodEntry, Goal, WeightLog } = require("../models");

// GET /dashboard - fetch today's dashboard with profile
router.get("/", auth, async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch full user instance for profile, current_weight, weight_unit
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    // User profile info
    const profile = {
      name: user.name || "",
      email: user.email || "",
      current_weight: user.current_weight || 0,
      weight_unit: user.weight_unit || "kg",
    };

    // Today's date range
    const today = new Date();
    const start = new Date(today.setHours(0, 0, 0, 0));
    const end = new Date(today.setHours(23, 59, 59, 999));

    // Fetch today's meals with food entries
    const meals = await Meal.findAll({
      where: { user_id: userId, date: { [Op.between]: [start, end] } },
      include: FoodEntry,
    });

    // Sum all consumed macros
    let consumed = { calories: 0, protein: 0, carbs: 0, fat: 0 };
    meals.forEach((meal) => {
      meal.FoodEntries.forEach((entry) => {
        consumed.calories += entry.calories || 0;
        consumed.protein += Number(entry.protein || 0);
        consumed.carbs += Number(entry.carbs || 0);
        consumed.fat += Number(entry.fat || 0);
      });
    });

    // Fetch goal
    const goalData = await Goal.findOne({ where: { user_id: userId } });
    const goal = {
      daily_calorie_target: goalData?.daily_calorie_target || 0,
      protein_target: goalData?.protein_target || 0,
      carb_target: goalData?.carb_target || 0,
      fat_target: goalData?.fat_target || 0,
      weight_goal: goalData?.weight_goal || 0,
    };

    // Remaining macros
    const remaining = {
      calories: Math.max(goal.daily_calorie_target - consumed.calories, 0),
      protein: Math.max(goal.protein_target - consumed.protein, 0),
      carbs: Math.max(goal.carb_target - consumed.carbs, 0),
      fat: Math.max(goal.fat_target - consumed.fat, 0),
    };

    // Get today's weight log (if any)
    const todayLog = await WeightLog.findOne({
      where: { user_id: userId, date: { [Op.between]: [start, end] } },
    });

    const weight = {
      current: todayLog?.weight || user.current_weight || 0,
      goal: goal.weight_goal || 0,
      unit: user.weight_unit || "kg",
    };

    // Return data (use `user` to match frontend)
    res.json({
      user: profile,
      goal,
      consumed,
      remaining,
      weight,
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
});

// POST /dashboard/weight/update - update current weight
router.post("/weight/update", auth, async (req, res) => {
  try {
    const { weight } = req.body;

    if (!weight || isNaN(weight))
      return res.status(400).json({ error: "Invalid weight" });

    // Fetch full user instance
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Update current weight
    user.current_weight = weight;
    await user.save();

    // Optionally log today's weight
    const today = new Date();
    await WeightLog.upsert({
      user_id: user.id,
      date: today.toISOString().split("T")[0],
      weight,
    });

    res.json({ weight: user.current_weight });
  } catch (err) {
    console.error("Weight update failed:", err);
    res.status(500).json({ error: "Failed to update weight" });
  }
});

module.exports = router;