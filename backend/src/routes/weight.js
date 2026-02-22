const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const { WeightLog, User } = require("../models");

router.use(auth);

// POST: Add/update today's weight
router.post("/today", async (req, res) => {
  try {
    const { weight } = req.body;
    const today = new Date().toISOString().split("T")[0];

    const [log, created] = await WeightLog.upsert({
      user_id: req.user.id,
      weight,
      date: today,
      weight_unit: req.user.weight_unit || 'kg'
    });

    // update user's current_weight
    await User.update({ current_weight: weight }, { where: { id: req.user.id } });

    res.json({ success: true, weight, date: today });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET: get weight history
router.get("/history", async (req, res) => {
  try {
    const logs = await WeightLog.findAll({
      where: { user_id: req.user.id },
      order: [["date", "DESC"]]
    });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;