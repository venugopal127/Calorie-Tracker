const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const { FoodEntry, Meal, Goal, User, WeightLog } = require("../models");
const { Sequelize, Op } = require("sequelize");

router.use(auth);

router.get("/advanced", async (req, res) => {
  try {
    const { range, mealType, date, page = 1, limit = 7 } = req.query;

    /* ===============================
       🔹 CALCULATE DATE RANGE
    ================================ */
    const today = new Date().toISOString().split("T")[0];
    let startDate, endDate;

    if (date) {
      startDate = endDate = date;
    } else if (range === "week") {
      const last7 = new Date();
      last7.setDate(last7.getDate() - 6);
      startDate = last7.toISOString().split("T")[0];
      endDate = today;
    } else {
      startDate = endDate = today;
    }

    /* ===============================
       🔹 TOTALS & MICROS
    ================================ */
    const mealWhere = { date: { [Op.between]: [startDate, endDate] } };
    if (mealType && mealType.toLowerCase() !== "all") {
      mealWhere.meal_type = mealType;
    }

    const totalsRaw = await FoodEntry.findAll({
      attributes: [
        [Sequelize.fn("SUM", Sequelize.fn("IFNULL", Sequelize.col("calories"), 0)), "calories"],
        [Sequelize.fn("SUM", Sequelize.fn("IFNULL", Sequelize.col("protein"), 0)), "protein"],
        [Sequelize.fn("SUM", Sequelize.fn("IFNULL", Sequelize.col("carbs"), 0)), "carbs"],
        [Sequelize.fn("SUM", Sequelize.fn("IFNULL", Sequelize.col("fat"), 0)), "fat"]
      ],
      include: [{ model: Meal, attributes: [], where: mealWhere }],
      where: { user_id: req.user.id },
      raw: true
    });

    const totals = {
      calories: Number(totalsRaw[0]?.calories || 0),
      protein: Number(totalsRaw[0]?.protein || 0),
      carbs: Number(totalsRaw[0]?.carbs || 0),
      fat: Number(totalsRaw[0]?.fat || 0)
    };

    /* ===============================
       🔹 MICROS
    ================================ */
    const microRows = await FoodEntry.findAll({
      attributes: ["micros"],
      include: [{ model: Meal, attributes: [], where: mealWhere }],
      where: { user_id: req.user.id }
    });

    let microTotals = {};
    microRows.forEach(row => {
      if (!row.micros) return;
      const parsed = typeof row.micros === "string" ? JSON.parse(row.micros) : row.micros;
      Object.keys(parsed).forEach(key => {
        microTotals[key] = (microTotals[key] || 0) + Number(parsed[key] || 0);
      });
    });

    /* ===============================
       🔹 CALORIE TREND
    ================================ */
    const offset = (Number(page) - 1) * Number(limit);
    const trendMealWhere = {};
    if (mealType && mealType.toLowerCase() !== "all") {
      trendMealWhere.meal_type = mealType;
    }

    const trendRaw = await FoodEntry.findAll({
      attributes: [
        [Sequelize.col("Meal.date"), "date"],
        [Sequelize.fn("SUM", Sequelize.fn("IFNULL", Sequelize.col("calories"), 0)), "calories"]
      ],
      include: [{ model: Meal, attributes: [], where: trendMealWhere }],
      where: { user_id: req.user.id },
      group: ["Meal.date"],
      order: [[Sequelize.col("Meal.date"), "DESC"]],
      limit: Number(limit),
      offset,
      raw: true
    });

    const trend = trendRaw.map(t => ({ date: t.date, calories: Number(t.calories || 0) })).reverse();

    /* ===============================
       🔹 GOALS
    ================================ */
    const goal = await Goal.findOne({ where: { user_id: req.user.id } });
    const goals = goal
      ? {
          calories: goal.daily_calorie_target || 0,
          protein: goal.protein_target || 0,
          carbs: goal.carb_target || 0,
          fat: goal.fat_target || 0,
        }
      : { calories: 0, protein: 0, carbs: 0, fat: 0 };

    /* ===============================
       🔹 CURRENT USER & WEIGHT TREND
    ================================ */
    const user = await User.findByPk(req.user.id);
    const weightInfo = {
      current: user.current_weight || 0,
      goal: goal?.weight_goal || 0,
      unit: user.weight_unit || "kg"
    };

    // Fetch last N days weight trend
    /* ===============================
   🔹 WEIGHT TREND WITH PAGINATION
=============================== */
const weightOffset = (Number(page) - 1) * Number(limit);

const weightLogs = await WeightLog.findAll({
  where: {
    user_id: req.user.id,
    date: { [Op.between]: [startDate, endDate] }
  },
  order: [["date", "ASC"]],
  limit: Number(limit),
  offset: weightOffset
});

const weightTrend = weightLogs.map(log => ({
  date: log.date,
  weight: Number(log.weight)
}));

    /* ===============================
       🔹 RESPONSE
    ================================ */
    res.json({
  totals,
  goals,
  micros: microTotals,
  trend,
  weight: weightInfo,
  weightTrend,
  pagination: {
    page: Number(page),
    limit: Number(limit)
  }
});

  } catch (err) {
    console.error("Report Error:", err);
    res.status(500).json({ error: "Report generation failed", details: err.message });
  }
});

module.exports = router;