const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const profileSchema = new mongoose.Schema(
  {
    age: {
      type: Number,
      min: 13,
      max: 120,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other", "prefer_not_to_say"],
    },
    education: {
      type: String,
      enum: [
        "primary",
        "secondary",
        "high_school",
        "bachelor",
        "master",
        "phd",
        "other",
      ],
    },
    nativeSpeaker: {
      type: Boolean,
      default: false,
    },
    languages: [String],
    proficiency: {
      type: String,
      enum: ["beginner", "intermediate", "advanced", "fluent"],
    },
    location: {
      country: String,
      region: String,
      city: String,
    },
    bio: {
      type: String,
      maxlength: 500,
    },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  role: {
    type: String,
    enum: ["user", "validator", "admin", "super_admin"],
    default: "user",
  },
  validatorStatus: {
    type: String,
    enum: ["none", "pending", "approved", "rejected"],
    default: "none",
  },
  // Profile metadata
  profile: {
    type: profileSchema,
    default: () => ({}),
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
