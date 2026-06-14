const express = require("express");
const router = express.Router();
const ContactRequest = require("../models/ContactRequest");
const { protect } = require("../middleware/auth");

// @route   POST /api/contact
// @desc    Submit a contact/language request
// @access  Private
router.post("/", protect, async (req, res) => {
  try {
    const { languageName, message } = req.body;

    if (!languageName || !message) {
      return res.status(400).json({
        success: false,
        message: "Please provide language name and message",
      });
    }

    const contactRequest = await ContactRequest.create({
      user: req.user._id,
      languageName,
      message,
    });

    res.status(201).json({
      success: true,
      message: "Request submitted successfully",
      data: contactRequest,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/contact/my
// @desc    Get user's contact requests
// @access  Private
router.get("/my", protect, async (req, res) => {
  try {
    const requests = await ContactRequest.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
