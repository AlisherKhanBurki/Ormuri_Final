const express = require("express");
const router = express.Router();
const User = require("../models/User");
const TextContribution = require("../models/TextContribution");
const AudioContribution = require("../models/AudioContribution");
const { protect, authorize } = require("../middleware/auth");

// @route   POST /api/validations/request
// @desc    Request to become a validator
// @access  Private
router.post("/request", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user.validatorStatus === "approved") {
      return res.status(400).json({
        success: false,
        message: "You are already a validator",
      });
    }

    if (user.validatorStatus === "pending") {
      return res.status(400).json({
        success: false,
        message: "Your request is already pending",
      });
    }

    user.validatorStatus = "pending";
    await user.save();

    res.json({
      success: true,
      message: "Validator request submitted successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/validations/pending
// @desc    Get pending contributions for validation
router.get(
  "/pending",
  protect,
  authorize("validator", "admin", "super_admin"),
  async (req, res) => {
    try {
      const { language, type } = req.query;

      let textContributions = [];
      let audioContributions = [];

      if (!type || type === "text") {
        textContributions = await TextContribution.find({
          language,
          validationStatus: "pending",
        })
          .populate("language contributedBy", "name username")
          .sort({ createdAt: 1 });
      }

      if (!type || type === "audio") {
        audioContributions = await AudioContribution.find({
          language,
          validationStatus: "pending",
        })
          .populate(
            "language textContribution contributedBy",
            "name text username",
          )
          .sort({ createdAt: 1 });
      }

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
  },
);

// @route   POST /api/validations/text/:id
// @desc    Validate or reject text contribution
router.post(
  "/text/:id",
  protect,
  authorize("validator", "admin", "super_admin"),
  async (req, res) => {
    try {
      const { status } = req.body; // 'validated' or 'rejected'

      const contribution = await TextContribution.findById(req.params.id);
      if (!contribution) {
        return res
          .status(404)
          .json({ success: false, message: "Contribution not found" });
      }

      contribution.validationStatus = status;
      contribution.validatedBy = req.user._id;
      contribution.validatedAt = Date.now();
      await contribution.save();

      res.json({ success: true, data: contribution });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// @route   POST /api/validations/audio/:id
// @desc    Validate or reject audio contribution
router.post(
  "/audio/:id",
  protect,
  authorize("validator", "admin", "super_admin"),
  async (req, res) => {
    try {
      const { status } = req.body; // 'validated' or 'rejected'

      const contribution = await AudioContribution.findById(req.params.id);
      if (!contribution) {
        return res
          .status(404)
          .json({ success: false, message: "Contribution not found" });
      }

      contribution.validationStatus = status;
      contribution.validatedBy = req.user._id;
      contribution.validatedAt = Date.now();
      await contribution.save();

      res.json({ success: true, data: contribution });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

module.exports = router;
