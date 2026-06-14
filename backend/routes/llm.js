const express = require("express");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/chat", protect, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "A valid message is required" });
    }

    const endpoint = process.env.HUGGINGFACE_LLM_URL;
    const token = process.env.HUGGINGFACE_API_TOKEN;

    if (!endpoint || !token) {
      return res.status(500).json({
        success: false,
        message:
          "LLM service is not configured. Set HUGGINGFACE_LLM_URL and HUGGINGFACE_API_TOKEN.",
      });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const prompt = message.trim();

    const hfResponse = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 300,
          temperature: 0.7,
          return_full_text: false,
        },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    const rawText = await hfResponse.text();
    let data;

    try {
      data = rawText ? JSON.parse(rawText) : null;
    } catch (parseError) {
      return res.status(502).json({
        success: false,
        message: "Invalid response from Hugging Face endpoint",
      });
    }

    if (!hfResponse.ok) {
      return res.status(hfResponse.status).json({
        success: false,
        message: data?.error || "Hugging Face request failed",
      });
    }

    let reply = "";
    if (Array.isArray(data) && data[0]?.generated_text) {
      reply = data[0].generated_text;
    } else if (data?.generated_text) {
      reply = data.generated_text;
    } else if (typeof data === "string") {
      reply = data;
    }

    if (!reply) {
      return res.status(502).json({
        success: false,
        message: "No generated text returned by Hugging Face endpoint",
      });
    }

    return res.json({
      success: true,
      data: {
        reply,
      },
    });
  } catch (error) {
    if (error.name === "AbortError") {
      return res.status(504).json({
        success: false,
        message: "LLM request timed out",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to process LLM request",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

module.exports = router;
