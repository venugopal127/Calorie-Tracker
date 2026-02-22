const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const auth = require("../middlewares/auth");
const { extractNutritionFromImage } = require("../services/geminiService");

const upload = multer({ dest: "uploads/" });

router.use(auth);

router.post("/extract-nutrition-image", upload.single("image"), async (req, res) => {
  try {
    const file = req.file;
    const imageBuffer = fs.readFileSync(file.path);
    const base64 = imageBuffer.toString("base64");

    const result = await extractNutritionFromImage(base64);

    fs.unlinkSync(file.path);

    res.json(result);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gemini image analysis failed" });
  }
});

module.exports = router;