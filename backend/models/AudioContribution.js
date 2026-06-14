const mongoose = require("mongoose");
const crypto = require("crypto");

const audioContributionSchema = new mongoose.Schema({
  language: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Language",
    required: true,
  },
  textContribution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "TextContribution",
    required: true,
  },
  audioUrl: {
    type: String,
    required: true,
  },
  audioFormat: {
    type: String,
    default: "wav",
  },
  contributedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  // Anonymous speaker ID - generated hash for privacy
  anonymousSpeakerId: {
    type: String,
  },
  dialect: {
    type: String,
    default: "",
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

// Pre-save hook to generate anonymous speaker ID
audioContributionSchema.pre("save", function (next) {
  if (!this.anonymousSpeakerId && this.contributedBy) {
    // Create anonymous ID by hashing user ID with a prefix
    this.anonymousSpeakerId =
      "SPK_" +
      crypto
        .createHash("sha256")
        .update(this.contributedBy.toString() + process.env.JWT_SECRET)
        .digest("hex")
        .substring(0, 12);
  }
  next();
});

module.exports = mongoose.model("AudioContribution", audioContributionSchema);
