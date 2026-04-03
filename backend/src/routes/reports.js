const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const { FoodEntry, Meal, Goal, User, WeightLog } = require("../models");
const { Sequelize, Op } = require("sequelize");

router.use(auth);

/* ================================================================
   🔹 HELPER — build date range from query params
================================================================ */
function buildDateRange(query) {
  const today = new Date().toISOString().split("T")[0];
  const { range, date, startDate: customStart, endDate: customEnd } = query;

  if (customStart && customEnd) return { startDate: customStart, endDate: customEnd };
  if (date) return { startDate: date, endDate: date };
  if (range === "week") {
    const last7 = new Date();
    last7.setDate(last7.getDate() - 6);
    return { startDate: last7.toISOString().split("T")[0], endDate: today };
  }
  // "today" or default
  return { startDate: today, endDate: today };
}

/* ================================================================
   🔹 ROUTE 1 — /calorie-trend
   Independent of date/meal filter. Full history, paginated.
================================================================ */
router.get("/calorie-trend", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 7);
    const offset = (page - 1) * limit;

    // Get ALL calorie data across all time, grouped by date
    const trendRaw = await FoodEntry.findAll({
      attributes: [
        [Sequelize.col("Meal.date"), "date"],
        [Sequelize.fn("SUM", Sequelize.col("FoodEntry.calories")), "calories"]
      ],
      include: [{
        model: Meal,
        attributes: [],
        where: { user_id: req.user.id } // meals owned by user
      }],
      where: { user_id: req.user.id },
      group: ["Meal.date"],
      order: [[Sequelize.col("Meal.date"), "DESC"]], // most recent first
      raw: true
    });

    const totalDays = trendRaw.length;

    // Paginate in-memory
    const paginated = trendRaw
      .slice(offset, offset + limit)
      .reverse() // show chronological within page
      .map(r => ({
        date: r.date,
        calories: Math.round(Number(r.calories || 0))
      }));

    res.json({ trend: paginated, totalDays, page, limit });
  } catch (err) {
    console.error("Calorie Trend Error:", err);
    res.status(500).json({ error: "Calorie trend failed", details: err.message });
  }
});

/* ================================================================
   🔹 ROUTE 2 — /weight-trend
   Independent of date/meal filter. Full history, paginated.
================================================================ */
router.get("/weight-trend", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 7);
    const offset = (page - 1) * limit;

    const allLogs = await WeightLog.findAll({
      where: { user_id: req.user.id },
      order: [["date", "DESC"]], // most recent first for pagination
      raw: true
    });

    const totalDays = allLogs.length;

    const paginated = allLogs
      .slice(offset, offset + limit)
      .reverse() // chronological within page
      .map(log => ({
        date: log.date,
        weight: Number(log.weight)
      }));

    res.json({ trend: paginated, totalDays, page, limit });
  } catch (err) {
    console.error("Weight Trend Error:", err);
    res.status(500).json({ error: "Weight trend failed", details: err.message });
  }
});

/* ================================================================
   🔹 ROUTE 3 — /analytics
   Depends on date range + meal type filter.
   Returns: averages, goals, macros (totals for pie), micros
================================================================ */
router.get("/analytics", async (req, res) => {
  try {
    const { mealType } = req.query;
    const { startDate, endDate } = buildDateRange(req.query);

    /* ── Meal WHERE clause ── */
    const mealWhere = {
      user_id: req.user.id,
      date: { [Op.between]: [startDate, endDate] }
    };

    if (mealType && mealType.toLowerCase() !== "all") {
      mealWhere.meal_type = mealType.toLowerCase();
    }

    /* ── Totals (used for pie charts) ── */
    const totalsRaw = await FoodEntry.findAll({
      attributes: [
        [Sequelize.fn("SUM", Sequelize.col("FoodEntry.calories")), "calories"],
        [Sequelize.fn("SUM", Sequelize.col("FoodEntry.protein")), "protein"],
        [Sequelize.fn("SUM", Sequelize.col("FoodEntry.carbs")), "carbs"],
        [Sequelize.fn("SUM", Sequelize.col("FoodEntry.fat")), "fat"]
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

    /* ── Days in range (for averages) ── */
    const days = Math.max(
      1,
      Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1
    );

    const averages = {
      calories: totals.calories / days,
      protein: totals.protein / days,
      carbs: totals.carbs / days,
      fat: totals.fat / days
    };

    /* ── Micronutrients ── */
    const microRows = await FoodEntry.findAll({
      attributes: ["micros"],
      include: [{ model: Meal, attributes: [], where: mealWhere }],
      where: { user_id: req.user.id }
    });

    const microTotals = {};
    microRows.forEach(row => {
      if (!row.micros) return;
      const parsed = typeof row.micros === "string" ? JSON.parse(row.micros) : row.micros;
      Object.keys(parsed).forEach(key => {
        microTotals[key] = (microTotals[key] || 0) + Number(parsed[key] || 0);
      });
    });

    /* ── Goals ── */
    const goal = await Goal.findOne({ where: { user_id: req.user.id } });
    const goals = goal
      ? {
        calories: goal.daily_calorie_target || 0,
        protein: goal.protein_target || 0,
        carbs: goal.carb_target || 0,
        fat: goal.fat_target || 0
      }
      : { calories: 0, protein: 0, carbs: 0, fat: 0 };

    res.json({
      averages,
      goals,
      macros: totals,    // raw totals for pie chart percentages
      micros: microTotals,
      meta: { startDate, endDate, days, mealType: mealType || "all" }
    });
  } catch (err) {
    console.error("Analytics Error:", err);
    res.status(500).json({ error: "Analytics failed", details: err.message });
  }
});

/* ================================================================
   🔹 ROUTE 4 — /advanced (legacy, kept for compatibility)
================================================================ */
router.get("/advanced", async (req, res) => {
  try {
    const { mealType, page = 1, limit = 7 } = req.query;
    const { startDate, endDate } = buildDateRange(req.query);

    const mealWhere = {
      user_id: req.user.id,
      date: { [Op.between]: [startDate, endDate] }
    };
    if (mealType && mealType.toLowerCase() !== "all") {
      mealWhere.meal_type = mealType.toLowerCase();
    }

    const totalsRaw = await FoodEntry.findAll({
      attributes: [
        [Sequelize.fn("SUM", Sequelize.col("FoodEntry.calories")), "calories"],
        [Sequelize.fn("SUM", Sequelize.col("FoodEntry.protein")), "protein"],
        [Sequelize.fn("SUM", Sequelize.col("FoodEntry.carbs")), "carbs"],
        [Sequelize.fn("SUM", Sequelize.col("FoodEntry.fat")), "fat"]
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

    const days = Math.max(
      1,
      Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1
    );
    const averages = {
      calories: totals.calories / days,
      protein: totals.protein / days,
      carbs: totals.carbs / days,
      fat: totals.fat / days
    };

    const microRows = await FoodEntry.findAll({
      attributes: ["micros"],
      include: [{ model: Meal, attributes: [], where: mealWhere }],
      where: { user_id: req.user.id }
    });
    const microTotals = {};
    microRows.forEach(row => {
      if (!row.micros) return;
      const parsed = typeof row.micros === "string" ? JSON.parse(row.micros) : row.micros;
      Object.keys(parsed).forEach(k => {
        microTotals[k] = (microTotals[k] || 0) + Number(parsed[k] || 0);
      });
    });

    const goal = await Goal.findOne({ where: { user_id: req.user.id } });
    const goals = goal
      ? { calories: goal.daily_calorie_target || 0, protein: goal.protein_target || 0, carbs: goal.carb_target || 0, fat: goal.fat_target || 0 }
      : { calories: 0, protein: 0, carbs: 0, fat: 0 };

    const user = await User.findByPk(req.user.id);
    const weightInfo = { current: user?.current_weight || 0, goal: goal?.weight_goal || 0, unit: user?.weight_unit || "kg" };

    // Trend paginated
    const trendRaw = await FoodEntry.findAll({
      attributes: [
        [Sequelize.col("Meal.date"), "date"],
        [Sequelize.fn("SUM", Sequelize.col("FoodEntry.calories")), "calories"]
      ],
      include: [{ model: Meal, attributes: [], where: mealWhere }],
      where: { user_id: req.user.id },
      group: ["Meal.date"],
      order: [[Sequelize.col("Meal.date"), "ASC"]],
      raw: true
    });
    const trendFull = trendRaw.map(t => ({ date: t.date, calories: Math.round(Number(t.calories || 0)) }));
    const offset = (Number(page) - 1) * Number(limit);
    const trend = trendFull.slice(offset, offset + Number(limit));

    const weightLogs = await WeightLog.findAll({
      where: { user_id: req.user.id, date: { [Op.between]: [startDate, endDate] } },
      order: [["date", "ASC"]],
      raw: true
    });
    const weightTrend = weightLogs.slice(offset, offset + Number(limit)).map(l => ({ date: l.date, weight: Number(l.weight) }));

    res.json({
      totals, averages, goals, micros: microTotals, trend, weight: weightInfo,
      weightTrend,
      pagination: { page: Number(page), limit: Number(limit), totalDays: trendFull.length }
    });
  } catch (err) {
    console.error("Report Error:", err);
    res.status(500).json({ error: "Report generation failed", details: err.message });
  }
});

module.exports = router;
