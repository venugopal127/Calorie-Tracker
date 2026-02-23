const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { Meal, FoodEntry } = require('../models');
const { Op } = require('sequelize');

router.use(auth);

/** Get meals by specific date (with FoodEntries) */
router.get('/', async (req, res) => {
  const user_id = req.user.id;
  const { date, page = 0, size = 10 } = req.query;

  if (!date) return res.status(400).json({ error: "Date query param is required" });

  try {
    const { count, rows } = await Meal.findAndCountAll({
      where: { 
        user_id, 
        date
      },
      include: [{ model: FoodEntry }],
      order: [
        ['meal_type', 'ASC'], // breakfast->lunch->dinner
        [FoodEntry, 'created_at', 'ASC'] // food entries in meal by time
      ],
      offset: page * size,
      limit: parseInt(size)
    });

    res.json({
      meals: rows,
      totalElements: count,
      totalPages: Math.ceil(count / size),
      currentPage: Number(page)
    });
  } catch (err) {
    console.error("Failed to fetch meals:", err);
    res.status(500).json({ error: "Failed to fetch meals" });
  }
});

module.exports = router;