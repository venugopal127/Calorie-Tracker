const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { FoodEntry, Meal } = require('../models');
const { Op } = require("sequelize");

router.use(auth);

/** Get today's entries */
router.get("/today", auth, async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const entries = await FoodEntry.findAll({
      where: { user_id: req.user.id },
      include: [{
        model: Meal,
        where: { date: today },
        required: true
      }],
      order: [["created_at", "DESC"]]
    });

    res.json(entries);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch today's meals" });
  }
});

/** Add food entry */
router.post("/", async (req, res) => {
  const user_id = req.user.id;

  const {
    meal_type,
    date,
    food_name,
    quantity,
    calories,
    protein,
    carbs,
    fat,
    micros
  } = req.body;

  if (!meal_type || !food_name) {
    return res.status(400).json({ error: "meal_type and food_name required" });
  }

  const mealDate = date || new Date().toISOString().split("T")[0];

  try {
    // 🔹 1. Find existing meal for user+date+type
    let meal = await Meal.findOne({
      where: { user_id, meal_type, date: mealDate }
    });

    // 🔹 2. If not exists, create it
    if (!meal) {
      meal = await Meal.create({
        user_id,
        meal_type,
        date: mealDate
      });
    }

    // 🔹 3. Create food entry inside that meal
    const entry = await FoodEntry.create({
      meal_id: meal.id,
      user_id,
      food_name,
      quantity,
      calories,
      protein,
      carbs,
      fat,
      micros
    });

    res.json({
      message: "Meal and food entry synced successfully",
      meal,
      entry
    });

  } catch (err) {
    console.error("Add Meal Error:", err);
    res.status(500).json({ error: "Failed to add meal" });
  }
});

/** Paginated entries (for reports) */
router.get('/', async (req, res) => {
  const user_id = req.user.id;
  const { startDate, endDate, mealType, page = 0, size = 10 } = req.query;

  const where = { user_id };
  const mealWhere = {};

  if (mealType) mealWhere.meal_type = mealType;

  if (startDate || endDate) {
    mealWhere.date = {};
    if (startDate) mealWhere.date[Op.gte] = startDate;
    if (endDate) mealWhere.date[Op.lte] = endDate;
  }

  const { count, rows } = await FoodEntry.findAndCountAll({
    where,
    include: [{ model: Meal, where: mealWhere, required: true }],
    offset: page * size,
    limit: parseInt(size),
    order: [['created_at', 'DESC']]
  });

  res.json({
    content: rows,
    totalElements: count,
    totalPages: Math.ceil(count / size),
    currentPage: Number(page)
  });
});

module.exports = router;