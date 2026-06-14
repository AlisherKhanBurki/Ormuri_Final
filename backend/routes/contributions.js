const express = require("express");
const router = express.Router();
const TextContribution = require("../models/TextContribution");
const AudioContribution = require("../models/AudioContribution");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

// @route   POST /api/contributions/text
// @desc    Create text contribution
// @access  Private
router.post("/text", protect, async (req, res) => {
  try {
    const { language, text, translation } = req.body;

    const contribution = await TextContribution.create({
      language,
      text,
      translation,
      contributedBy: req.user._id,
    });

    res.status(201).json({ success: true, data: contribution });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/contributions/text/pending
// @desc    Get pending text contributions for speaking
// @access  Private
router.get("/text/pending", protect, async (req, res) => {
  try {
    const { language } = req.query;

    // Get validated text contributions that don't have validated audio
    const textContributions = await TextContribution.find({
      language,
      validationStatus: "validated",
    }).populate("language contributedBy", "name username");

    // Filter out texts that already have validated audio by this user
    const contributions = [];
    for (let text of textContributions) {
      const existingAudio = await AudioContribution.findOne({
        textContribution: text._id,
        contributedBy: req.user._id,
      });

      if (!existingAudio) {
        contributions.push(text);
      }
    }

    res.json({ success: true, data: contributions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/contributions/audio
// @desc    Create audio contribution
// @access  Private
router.post("/audio", protect, upload.single("audio"), async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Please upload an audio file" });
    }

    const { language, textContribution, dialect } = req.body;

    const contribution = await AudioContribution.create({
      language,
      textContribution,
      audioUrl: `/uploads/audio/${req.file.filename}`,
      audioFormat: req.file.mimetype?.includes("wav") ? "wav" : "webm",
      dialect: dialect || "",
      contributedBy: req.user._id,
    });

    res.status(201).json({ success: true, data: contribution });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/contributions/my
// @desc    Get user's contributions
// @access  Private
router.get("/my", protect, async (req, res) => {
  try {
    const textContributions = await TextContribution.find({
      contributedBy: req.user._id,
    })
      .populate("language", "name")
      .sort({ createdAt: -1 });

    const audioContributions = await AudioContribution.find({
      contributedBy: req.user._id,
    })
      .populate("language textContribution", "name text")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        text: textContributions,
        audio: audioContributions,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
