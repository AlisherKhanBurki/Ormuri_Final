const express = require("express");
const router = express.Router();
const Language = require("../models/Language");
const { protect } = require("../middleware/auth");

// @route   GET /api/languages
// @desc    Get all active languages
// @access  Public
router.get("/", async (req, res) => {
  try {
    const languages = await Language.find({ isActive: true }).sort({ name: 1 });
    res.json({ success: true, data: languages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/languages/:id
// @desc    Get single language
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    const language = await Language.findById(req.params.id);
    if (!language) {
      return res
        .status(404)
        .json({ success: false, message: "Language not found" });
    }
    res.json({ success: true, data: language });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
