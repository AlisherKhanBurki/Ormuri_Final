const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Language = require("../models/Language");
const ContactRequest = require("../models/ContactRequest");
const TextContribution = require("../models/TextContribution");
const AudioContribution = require("../models/AudioContribution");
const { protect, authorize } = require("../middleware/auth");

// @route   GET /api/admin/dashboard
// @desc    Get dashboard statistics
router.get(
  "/dashboard",
  protect,
  authorize("admin", "super_admin"),
  async (req, res) => {
    try {
      const totalUsers = await User.countDocuments();
      const totalLanguages = await Language.countDocuments();
      const pendingValidators = await User.countDocuments({
        validatorStatus: "pending",
      });
      const pendingContacts = await ContactRequest.countDocuments({
        status: "pending",
      });
      const pendingTextValidations = await TextContribution.countDocuments({
        validationStatus: "pending",
      });
      const pendingAudioValidations = await AudioContribution.countDocuments({
        validationStatus: "pending",
      });

      res.json({
        success: true,
        data: {
          totalUsers,
          totalLanguages,
          pendingValidators,
          pendingContacts,
          pendingTextValidations,
          pendingAudioValidations,
        },
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// @route   GET /api/admin/validators/pending
// @desc    Get pending validator requests
router.get(
  "/validators/pending",
  protect,
  authorize("admin", "super_admin"),
  async (req, res) => {
    try {
      const users = await User.find({ validatorStatus: "pending" })
        .select("-password")
        .sort({ createdAt: -1 });

      res.json({ success: true, data: users });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// @route   POST /api/admin/validators/:id/approve
// @desc    Approve validator request
router.post(
  "/validators/:id/approve",
  protect,
  authorize("admin", "super_admin"),
  async (req, res) => {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      user.role = "validator";
      user.validatorStatus = "approved";
      await user.save();

      res.json({
        success: true,
        message: "Validator approved successfully",
        data: user,
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// @route   POST /api/admin/validators/:id/reject
// @desc    Reject validator request
router.post(
  "/validators/:id/reject",
  protect,
  authorize("admin", "super_admin"),
  async (req, res) => {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      user.validatorStatus = "rejected";
      await user.save();

      res.json({
        success: true,
        message: "Validator request rejected",
        data: user,
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// @route   POST /api/admin/languages
// @desc    Create new language
router.post(
  "/languages",
  protect,
  authorize("admin", "super_admin"),
  async (req, res) => {
    try {
      const { name, code, description, hasLearningModel } = req.body;

      const language = await Language.create({
        name,
        code,
        description,
        hasLearningModel: hasLearningModel || false,
        createdBy: req.user._id,
      });

      res.status(201).json({ success: true, data: language });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// @route   GET /api/admin/languages
// @desc    Get all languages (including inactive)
router.get(
  "/languages",
  protect,
  authorize("admin", "super_admin"),
  async (req, res) => {
    try {
      const languages = await Language.find().sort({ name: 1 });
      res.json({ success: true, data: languages });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// @route   PUT /api/admin/languages/:id
// @desc    Update language
router.put(
  "/languages/:id",
  protect,
  authorize("admin", "super_admin"),
  async (req, res) => {
    try {
      const language = await Language.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true },
      );

      if (!language) {
        return res
          .status(404)
          .json({ success: false, message: "Language not found" });
      }

      res.json({ success: true, data: language });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// @route   DELETE /api/admin/languages/:id
// @desc    Delete language
router.delete(
  "/languages/:id",
  protect,
  authorize("super_admin"),
  async (req, res) => {
    try {
      const language = await Language.findByIdAndDelete(req.params.id);

      if (!language) {
        return res
          .status(404)
          .json({ success: false, message: "Language not found" });
      }

      res.json({ success: true, message: "Language deleted successfully" });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// @route   GET /api/admin/contact-requests
// @desc    Get all contact requests
router.get(
  "/contact-requests",
  protect,
  authorize("admin", "super_admin"),
  async (req, res) => {
    try {
      const requests = await ContactRequest.find()
        .populate("user", "username email")
        .sort({ createdAt: -1 });

      res.json({ success: true, data: requests });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// @route   PUT /api/admin/contact-requests/:id
// @desc    Update contact request status
router.put(
  "/contact-requests/:id",
  protect,
  authorize("admin", "super_admin"),
  async (req, res) => {
    try {
      const { status, adminNotes } = req.body;

      const request = await ContactRequest.findByIdAndUpdate(
        req.params.id,
        { status, adminNotes },
        { new: true },
      ).populate("user", "username email");

      if (!request) {
        return res
          .status(404)
          .json({ success: false, message: "Request not found" });
      }

      res.json({ success: true, data: request });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

module.exports = router;
