const express = require("express");
const { protect } = require("../middleware/auth");
const User = require("../models/User");

const router = express.Router();

// @route   GET /api/profile
// @desc    Get user profile data
// @access  Private
router.get("/", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      data: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        validatorStatus: user.validatorStatus,
        profile: user.profile || {},
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/profile
// @desc    Update user profile data
// @access  Private
router.put("/", protect, async (req, res) => {
  try {
    const {
      age,
      gender,
      education,
      nativeSpeaker,
      languages,
      proficiency,
      location,
      bio,
    } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Initialize profile if it doesn't exist
    if (!user.profile) {
      user.profile = {};
    }

    // Update profile fields if provided
    if (age !== undefined) {
      if (age < 13 || age > 120) {
        return res
          .status(400)
          .json({ success: false, message: "Age must be between 13 and 120" });
      }
      user.profile.age = age;
    }

    if (gender !== undefined) {
      if (!["male", "female", "other", "prefer_not_to_say"].includes(gender)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid gender value" });
      }
      user.profile.gender = gender;
    }

    if (education !== undefined) {
      if (
        ![
          "primary",
          "secondary",
          "high_school",
          "bachelor",
          "master",
          "phd",
          "other",
        ].includes(education)
      ) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid education value" });
      }
      user.profile.education = education;
    }

    if (nativeSpeaker !== undefined) {
      user.profile.nativeSpeaker = Boolean(nativeSpeaker);
    }

    if (languages !== undefined) {
      if (
        !Array.isArray(languages) ||
        !languages.every((lang) => typeof lang === "string")
      ) {
        return res.status(400).json({
          success: false,
          message: "Languages must be an array of strings",
        });
      }
      user.profile.languages = languages;
    }

    if (proficiency !== undefined) {
      if (
        !["beginner", "intermediate", "advanced", "fluent"].includes(
          proficiency,
        )
      ) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid proficiency value" });
      }
      user.profile.proficiency = proficiency;
    }

    if (location !== undefined) {
      if (typeof location !== "object") {
        return res.status(400).json({
          success: false,
          message: "Location must be an object",
        });
      }
      if (!user.profile.location) {
        user.profile.location = {};
      }
      user.profile.location.country = location.country || "";
      user.profile.location.region = location.region || "";
      user.profile.location.city = location.city || "";
    }

    if (bio !== undefined) {
      if (typeof bio !== "string" || bio.length > 500) {
        return res.status(400).json({
          success: false,
          message: "Bio must be a string under 500 characters",
        });
      }
      user.profile.bio = bio;
    }

    // Mark profile as modified so Mongoose saves it
    user.markModified("profile");

    // Save updated user
    await user.save();

    res.json({
      success: true,
      message: "Profile updated successfully",
      data: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        validatorStatus: user.validatorStatus,
        profile: user.profile,
      },
    });
  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
