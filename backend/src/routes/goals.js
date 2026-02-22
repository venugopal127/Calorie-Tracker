const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const { Goal } = require("../models");

// Get goal
router.get("/", auth, async (req, res) => {
  try {
    const goal = await Goal.findOne({
      where: { user_id: req.user.id },
    });
    res.json(goal || {});
  } catch (err) {
    console.error("GET /goal ERROR:", err);
    res.status(500).json({ error: "Failed to fetch goal" });
  }
});

// Create / Update goal
router.post("/", auth, async (req, res) => {
  try {
    let {
      daily_calorie_target,
      protein_target,
      carb_target,
      fat_target,
      weight_goal ,
    } = req.body;

    if (daily_calorie_target === undefined || daily_calorie_target === null) {
      return res.status(400).json({ error: "daily_calorie_target is required" });
    }

    // Convert all inputs to numbers (or fallback to 0)
    daily_calorie_target = Number(daily_calorie_target);
    protein_target = protein_target !== undefined ? Number(protein_target) : undefined;
    carb_target = carb_target !== undefined ? Number(carb_target) : undefined;
    fat_target = fat_target !== undefined ? Number(fat_target) : undefined;
    weight_goal = weight_goal !== undefined ? Number(weight_goal) : undefined;
    

    let goal = await Goal.findOne({ where: { user_id: req.user.id } });

    if (goal) {
      // Update only if values are provided
      

      goal.daily_calorie_target = daily_calorie_target;
      if (protein_target !== undefined) goal.protein_target = protein_target;
      if (carb_target !== undefined) goal.carb_target = carb_target;
      if (fat_target !== undefined) goal.fat_target = fat_target;
      if (weight_goal !== undefined) goal.weight_goal = weight_goal;
      await goal.save();

      console.log("Goal after update:", goal.toJSON());
    } else {
      // Create new goal
      goal = await Goal.create({
        user_id: req.user.id,
        daily_calorie_target,
        protein_target: protein_target !== undefined ? protein_target : 0,
        carb_target: carb_target !== undefined ? carb_target : 0,
        fat_target: fat_target !== undefined ? fat_target : 0,
        weight_goal: weight_goal !== undefined ? weight_goal : 0
      });

      
    }

    res.json(goal);
  } catch (err) {
    console.error("POST /goal ERROR:", err);
    res.status(500).json({ error: "Failed to save goal" });
  }
});

module.exports = router;