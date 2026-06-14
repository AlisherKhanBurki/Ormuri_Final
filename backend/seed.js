const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

// Load environment variables
dotenv.config();

// Import models
const User = require("./models/User");
const Language = require("./models/Language");

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

const seedDatabase = async () => {
  try {
    console.log("Starting database seeding...");

    // Clear existing data (optional - comment out if you want to keep existing data)
    await User.deleteMany({});
    await Language.deleteMany({});
    console.log("Cleared existing data");

    // Create Super Admin (password will be hashed by User model pre-save hook)
    const admin = await User.create({
      username: "admin",
      email: "admin@ormuri.com",
      password: "admin123",
      role: "super_admin",
      validatorStatus: "approved",
    });

    console.log("✓ Admin user created");
    console.log("  Email: admin@ormuri.com");
    console.log("  Password: admin123");

    // Create Ormuri Language
    const ormuri = await Language.create({
      name: "Ormuri",
      code: "ORM",
      description:
        "An endangered Eastern Iranian language spoken in Pakistan and Afghanistan",
      isActive: true,
      hasLearningModel: true,
      createdBy: admin._id,
    });

    console.log("✓ Ormuri language added");

    // Create other sample languages
    await Language.create({
      name: "Wakhi",
      code: "WBL",
      description:
        "An endangered Indo-European language spoken in the Wakhan Corridor and surrounding areas",
      isActive: true,
      hasLearningModel: false,
      createdBy: admin._id,
    });

    await Language.create({
      name: "Burushaski",
      code: "BSK",
      description:
        "A language isolate spoken by the Burusho people in northern Pakistan",
      isActive: true,
      hasLearningModel: false,
      createdBy: admin._id,
    });

    await Language.create({
      name: "Kalasha",
      code: "KLS",
      description:
        "An endangered Indo-Aryan language spoken by the Kalash people of Pakistan",
      isActive: true,
      hasLearningModel: false,
      createdBy: admin._id,
    });

    console.log("✓ Additional languages added");

    console.log("\n=================================");
    console.log("Database seeded successfully!");
    console.log("=================================");
    console.log("\nAdmin Login Credentials:");
    console.log("  Email: admin@ormuri.com");
    console.log("  Password: admin123");
    console.log(
      "\n⚠️  IMPORTANT: Change the admin password after first login!"
    );
    console.log("=================================\n");

    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

seedDatabase();
