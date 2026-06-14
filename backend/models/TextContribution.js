const mongoose = require("mongoose");

const textContributionSchema = new mongoose.Schema({
  language: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Language",
    required: true,
  },
  text: {
    type: String,
    required: true,
    trim: true,
  },
  translation: {
    type: String,
    default: "",
  },
  contributedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  validationStatus: {
    type: String,
    enum: ["pending", "validated", "rejected"],
    default: "pending",
  },
  validatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  validatedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("TextContribution", textContributionSchema);
