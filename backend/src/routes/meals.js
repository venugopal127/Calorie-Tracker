const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { Meal } = require('../models');

router.use(auth);

/** Create meal */
router.post('/', async (req, res) => {
  const user_id = req.user.id;
  const { meal_type, date } = req.body;
  if (!meal_type || !date) return res.status(400).json({ error: 'meal_type and date required' });
  try {
    const meal = await Meal.create({ user_id, meal_type, date });
    res.json(meal);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Invalid data' });
  }
});

/** List meals by date range & type (pagination optional) */
router.get('/', async (req, res) => {
  const user_id = req.user.id;
  const { startDate, endDate, mealType, page = 0, size = 10 } = req.query;
  const where = { user_id };
  if (mealType) where.meal_type = mealType;
  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date['$gte'] = startDate; // sequelize will convert
    if (endDate) where.date['$lte'] = endDate;
  }
  const { count, rows } = await Meal.findAndCountAll({
    where,
    offset: page * size,
    limit: parseInt(size),
    order: [['date','DESC']]
  });
  res.json({ content: rows, totalElements: count, totalPages: Math.ceil(count/size), currentPage: Number(page) });
});

module.exports = router;