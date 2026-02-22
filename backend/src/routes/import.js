const express = require("express");
const router = express.Router();
const multer = require("multer");
const auth = require("../middlewares/auth");
const { Meal, FoodEntry } = require("../models");
const { parseMealFromImage } = require("../services/geminiVisionService");
const fs = require("fs");

const upload = multer({ dest: "uploads/" });

router.post("/image", auth, upload.single("image"), async (req, res) => {
  try {
    console.log("=== IMPORT IMAGE STARTED ===");

    if (!req.file) {
      console.log("No file received");
      return res.status(400).json({ error: "No image uploaded" });
    }

    console.log("File received:", req.file);
    console.log("User:", req.user);

    const filePath = req.file.path;
    console.log("File path:", filePath);

    // Call Gemini
    console.log("Calling Gemini Vision...");
    const parsed = await parseMealFromImage(
     filePath,
     req.file.mimetype   // ✅ pass mimeType here
    );
    console.log("Gemini response parsed:", parsed);

    // Create Meal
    console.log("Creating meal...");
    const today = new Date().toISOString().split("T")[0];

const meal = await Meal.create({
  user_id: req.user.id,
  meal_type: parsed.meal_type,
  date: today
});
    console.log("Meal created:", meal.id);

    // Create Food Entries
    const created = [];

    for (const item of parsed.items) {
      console.log("Creating food entry:", item);

      const entry = await FoodEntry.create({
        meal_id: meal.id,
        user_id: req.user.id,
        ...item
      });

      created.push(entry);
    }

    console.log("All entries created.");

    // Delete temp file
    fs.unlinkSync(filePath);
    console.log("Temp file deleted.");

    console.log("=== IMPORT SUCCESS ===");

    res.json({
  meal,
  food_entries: created
});

  } catch (err) {
    console.error("=== IMPORT ERROR FULL ===");
    console.error("Message:", err.message);
    console.error("Stack:", err.stack);
    console.error("Axios Response:", err.response?.data);

    res.status(500).json({
      error: err.response?.data || err.message || "Unknown error"
    });
  }
});

module.exports = router;