const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const archiver = require("archiver");
const TextContribution = require("../models/TextContribution");
const AudioContribution = require("../models/AudioContribution");
const Language = require("../models/Language");
const { protect, authorize } = require("../middleware/auth");

// @route   GET /api/dataset/validated
// @desc    Get all validated audio with corresponding text data
// @access  Private
router.get("/validated", protect, async (req, res) => {
  try {
    const { language, page = 1, limit = 20, includeAll = "false" } = req.query;

    // If includeAll is true, show all audio (for debugging), otherwise only validated
    const query =
      includeAll === "true" ? {} : { validationStatus: "validated" };

    if (language) {
      query.language = language;
    }

    const total = await AudioContribution.countDocuments(query);
    const audioContributions = await AudioContribution.find(query)
      .populate({
        path: "textContribution",
        select: "text translation validatedBy validatedAt validationStatus",
        populate: {
          path: "validatedBy",
          select: "username",
        },
      })
      .populate("language", "name code dialects")
      .populate("validatedBy", "username profile")
      .populate("contributedBy", "username")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // Format the data with metadata
    const formattedData = audioContributions.map((audio) => ({
      id: audio._id,
      text: audio.textContribution?.text || "",
      translation: audio.textContribution?.translation || "",
      audioUrl: audio.audioUrl,
      audioFormat: audio.audioFormat || "wav",
      validationStatus: audio.validationStatus,
      textValidationStatus:
        audio.textContribution?.validationStatus || "unknown",
      metadata: {
        language: audio.language?.name || "",
        languageCode: audio.language?.code || "",
        dialect: audio.dialect || "Standard",
        anonymousSpeakerId: audio.anonymousSpeakerId || "",
        validatorId: audio.validatedBy?._id?.toString() || "",
        validatorUsername: audio.validatedBy?.username || "",
        validatorAge: audio.validatedBy?.profile?.age ?? "",
        validatorGender: audio.validatedBy?.profile?.gender || "",
        validatorEducation: audio.validatedBy?.profile?.education || "",
        validatorNativeSpeaker:
          typeof audio.validatedBy?.profile?.nativeSpeaker === "boolean"
            ? audio.validatedBy.profile.nativeSpeaker
            : "",
        validatorProficiency: audio.validatedBy?.profile?.proficiency || "",
        validatorLocation: [
          audio.validatedBy?.profile?.location?.city || "",
          audio.validatedBy?.profile?.location?.region || "",
          audio.validatedBy?.profile?.location?.country || "",
        ]
          .filter(Boolean)
          .join(", "),
        contributorUsername: audio.contributedBy?.username || "",
        textValidatorId:
          audio.textContribution?.validatedBy?._id?.toString() || "",
        validatedAt: audio.validatedAt,
      },
      createdAt: audio.createdAt,
    }));

    res.json({
      success: true,
      data: formattedData,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/dataset/stats
// @desc    Get dataset statistics
// @access  Private
router.get("/stats", protect, async (req, res) => {
  try {
    const { language } = req.query;

    const baseQuery = {};
    if (language) {
      baseQuery.language = language;
    }

    const validatedQuery = { ...baseQuery, validationStatus: "validated" };
    const pendingQuery = { ...baseQuery, validationStatus: "pending" };

    const totalValidatedAudio =
      await AudioContribution.countDocuments(validatedQuery);
    const totalPendingAudio =
      await AudioContribution.countDocuments(pendingQuery);
    const totalValidatedText = await TextContribution.countDocuments({
      ...baseQuery,
      validationStatus: "validated",
    });
    const totalPendingText = await TextContribution.countDocuments({
      ...baseQuery,
      validationStatus: "pending",
    });

    // Get unique speakers from validated data
    const uniqueSpeakers = await AudioContribution.distinct(
      "anonymousSpeakerId",
      validatedQuery,
    );

    // Get languages with validated data
    const languagesWithData = await AudioContribution.aggregate([
      { $match: validatedQuery },
      { $group: { _id: "$language", count: { $sum: 1 } } },
      {
        $lookup: {
          from: "languages",
          localField: "_id",
          foreignField: "_id",
          as: "languageInfo",
        },
      },
      { $unwind: "$languageInfo" },
      {
        $project: {
          name: "$languageInfo.name",
          code: "$languageInfo.code",
          count: 1,
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        totalValidatedAudio,
        totalValidatedText,
        totalPendingAudio,
        totalPendingText,
        uniqueSpeakers: uniqueSpeakers.length,
        languagesWithData,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/dataset/download
// @desc    Download validated dataset as ZIP (audio files + metadata JSON/CSV)
// @access  Private (Validator, Admin, Super Admin)
router.get(
  "/download",
  protect,
  authorize("validator", "admin", "super_admin"),
  async (req, res) => {
    try {
      const { language, format = "json" } = req.query;

      const query = { validationStatus: "validated" };
      if (language) {
        query.language = language;
      }

      const audioContributions = await AudioContribution.find(query)
        .populate({
          path: "textContribution",
          select: "text translation validatedBy validatedAt",
        })
        .populate("language", "name code dialects")
        .populate("validatedBy", "_id username profile")
        .sort({ createdAt: 1 });

      if (audioContributions.length === 0) {
        return res.status(404).json({
          success: false,
          message: "No validated data found for download",
        });
      }

      // Get language info for filename
      let languageInfo = null;
      if (language) {
        languageInfo = await Language.findById(language);
      }

      const timestamp = new Date().toISOString().split("T")[0];
      const fileName = languageInfo
        ? `${languageInfo.name.toLowerCase()}_dataset_${timestamp}.zip`
        : `ormuri_dataset_${timestamp}.zip`;

      // Set response headers for ZIP download
      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${fileName}"`,
      );

      // Create archive
      const archive = archiver("zip", { zlib: { level: 9 } });
      archive.pipe(res);

      // Prepare metadata array
      const metadata = [];
      const audioDir = path.join(__dirname, "..", "uploads", "audio");

      for (let i = 0; i < audioContributions.length; i++) {
        const audio = audioContributions[i];
        const audioFileName = path.basename(audio.audioUrl);
        const audioFilePath = path.join(audioDir, audioFileName);

        // Create a standardized filename (e.g., 0001.wav, 0002.wav)
        const index = String(i + 1).padStart(4, "0");
        const newAudioFileName = `${index}.wav`;

        // Add audio file to archive if it exists
        if (fs.existsSync(audioFilePath)) {
          archive.file(audioFilePath, { name: `audio/${newAudioFileName}` });
        }

        // Add metadata entry
        metadata.push({
          file: newAudioFileName,
          text: audio.textContribution?.text || "",
          translation: audio.textContribution?.translation || "",
          language: audio.language?.name || "",
          languageCode: audio.language?.code || "",
          dialect: audio.dialect || "Standard",
          anonymousSpeakerId: audio.anonymousSpeakerId || "",
          validatorId: audio.validatedBy?._id?.toString() || "",
          validatorUsername: audio.validatedBy?.username || "",
          validatorAge: audio.validatedBy?.profile?.age ?? "",
          validatorGender: audio.validatedBy?.profile?.gender || "",
          validatorEducation: audio.validatedBy?.profile?.education || "",
          validatorNativeSpeaker:
            typeof audio.validatedBy?.profile?.nativeSpeaker === "boolean"
              ? audio.validatedBy.profile.nativeSpeaker
              : "",
          validatorProficiency: audio.validatedBy?.profile?.proficiency || "",
          validatorLocation: [
            audio.validatedBy?.profile?.location?.city || "",
            audio.validatedBy?.profile?.location?.region || "",
            audio.validatedBy?.profile?.location?.country || "",
          ]
            .filter(Boolean)
            .join(", "),
          validatedAt: audio.validatedAt?.toISOString() || "",
        });
      }

      // Add metadata file
      if (format === "csv") {
        // Create CSV content
        const headers = [
          "file",
          "text",
          "translation",
          "language",
          "languageCode",
          "dialect",
          "anonymousSpeakerId",
          "validatorId",
          "validatorUsername",
          "validatorAge",
          "validatorGender",
          "validatorEducation",
          "validatorNativeSpeaker",
          "validatorProficiency",
          "validatorLocation",
          "validatedAt",
        ];
        const csvContent = [
          headers.join(","),
          ...metadata.map((row) =>
            headers
              .map((h) => `"${(row[h] || "").toString().replace(/"/g, '""')}"`)
              .join(","),
          ),
        ].join("\n");
        archive.append(csvContent, { name: "metadata.csv" });
      } else {
        // JSON format
        archive.append(JSON.stringify(metadata, null, 2), {
          name: "metadata.json",
        });
      }

      // Add a text file with parallel text for easy reading
      const parallelText = metadata
        .map(
          (m, i) =>
            `[${i + 1}] ${m.file}\n` +
            `Text: ${m.text}\n` +
            `Translation: ${m.translation}\n` +
            `Speaker: ${m.anonymousSpeakerId}\n` +
            `Dialect: ${m.dialect}\n` +
            `---`,
        )
        .join("\n\n");
      archive.append(parallelText, { name: "transcriptions.txt" });

      // Add README
      const readme = `# ${languageInfo?.name || "Ormuri"} Language Dataset

## Overview
This dataset contains validated audio recordings with corresponding text transcriptions.

## Contents
- audio/ - Directory containing audio files in WAV format
- metadata.${format} - Metadata file with all information
- transcriptions.txt - Simple text file with transcriptions

## Metadata Fields
- file: Audio filename
- text: Original text in the target language
- translation: English translation (if available)
- language: Language name
- languageCode: ISO language code
- dialect: Dialect/variety
- anonymousSpeakerId: Anonymous identifier for the speaker
- validatorId: ID of the validator who approved this entry
- validatorUsername: Username of the validator
- validatorAge: Age of the validator
- validatorGender: Gender of the validator
- validatorEducation: Education level of the validator
- validatorNativeSpeaker: Whether validator is a native speaker
- validatorProficiency: Validator proficiency level
- validatorLocation: Validator location (city, region, country)
- validatedAt: Timestamp of validation

## Statistics
- Total audio files: ${audioContributions.length}
- Language: ${languageInfo?.name || "Multiple"}
- Generated: ${new Date().toISOString()}

## License
Please contact the project administrators for licensing information.
`;
      archive.append(readme, { name: "README.md" });

      archive.finalize();
    } catch (error) {
      console.error("Download error:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

// @route   GET /api/dataset/download-metadata
// @desc    Download only metadata (no audio files)
// @access  Private
router.get("/download-metadata", protect, async (req, res) => {
  try {
    const { language, format = "json" } = req.query;

    const query = { validationStatus: "validated" };
    if (language) {
      query.language = language;
    }

    const audioContributions = await AudioContribution.find(query)
      .populate({
        path: "textContribution",
        select: "text translation",
      })
      .populate("language", "name code")
      .populate("validatedBy", "_id username profile")
      .sort({ createdAt: 1 });

    if (audioContributions.length === 0) {
      return res.status(404).json({
        success: false,
        message:
          "No validated data found. Please validate some audio contributions first.",
      });
    }

    const metadata = audioContributions.map((audio, i) => ({
      index: i + 1,
      text: audio.textContribution?.text || "",
      translation: audio.textContribution?.translation || "",
      language: audio.language?.name || "",
      languageCode: audio.language?.code || "",
      dialect: audio.dialect || "Standard",
      anonymousSpeakerId: audio.anonymousSpeakerId || "",
      validatorId: audio.validatedBy?._id?.toString() || "",
      validatorUsername: audio.validatedBy?.username || "",
      validatorAge: audio.validatedBy?.profile?.age ?? "",
      validatorGender: audio.validatedBy?.profile?.gender || "",
      validatorEducation: audio.validatedBy?.profile?.education || "",
      validatorNativeSpeaker:
        typeof audio.validatedBy?.profile?.nativeSpeaker === "boolean"
          ? audio.validatedBy.profile.nativeSpeaker
          : "",
      validatorProficiency: audio.validatedBy?.profile?.proficiency || "",
      validatorLocation: [
        audio.validatedBy?.profile?.location?.city || "",
        audio.validatedBy?.profile?.location?.region || "",
        audio.validatedBy?.profile?.location?.country || "",
      ]
        .filter(Boolean)
        .join(", "),
      validatedAt: audio.validatedAt?.toISOString() || "",
    }));

    if (format === "csv") {
      const headers = Object.keys(metadata[0] || {});
      const csvContent = [
        headers.join(","),
        ...metadata.map((row) =>
          headers
            .map((h) => `"${(row[h] || "").toString().replace(/"/g, '""')}"`)
            .join(","),
        ),
      ].join("\n");

      res.setHeader("Content-Type", "text/csv");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="metadata.csv"',
      );
      res.send(csvContent);
    } else {
      res.setHeader("Content-Type", "application/json");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="metadata.json"',
      );
      res.json(metadata);
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
