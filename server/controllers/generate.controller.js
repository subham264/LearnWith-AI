import Notes from "../models/notes.model.js";
import UserModel from "../models/user.model.js";
import { generateGeminiResponse } from "../services/gemini.services.js";
import { generatePhotoFromPrompt } from "../services/unsplash.services.js";
import { buildPrompt } from "../utils/PromptBuilder.js";

export const generateNotes = async (req, res) => {
  try {
    const {
      topic,
      classLevel,
      examType,
      revisionMode = false,
      includeDiagram = false,
      includeChart = false,
      includePhoto = false,
    } = req.body;

    if (!topic) {
      return res.status(400).json({ message: "Topic is required" });
    }

    const user = await UserModel.findById(req.userId);
    if (!user) {
      return res.status(400).json({ message: "user is not found" });
    }

    if (user.credits < 10) {
      user.isCreditAvailable = false;
      await user.save();
      return res.status(403).json({
        message: "Insufficient credits",
      });
    }

    const prompt = buildPrompt({
      topic,
      classLevel,
      examType,
      revisionMode,
      includeDiagram,
      includeChart,
      includePhoto,
    });

    const aiResponse = await generateGeminiResponse(prompt);

    let photoUrl = null;
    if (includePhoto && aiResponse.photoPrompt) {
      try {
        photoUrl = await generatePhotoFromPrompt(aiResponse.photoPrompt);
      } catch (err) {
        console.error("Photo generation failed:", err.message);
        // continue without photo rather than failing the whole request
      }
    }

    const notes = await Notes.create({
      user: user._id,
      topic,
      classLevel,
      examType,
      revisionMode,
      includeDiagram,
      includeChart,
      includePhoto,
      content: aiResponse,
      photoUrl,
    });

    user.credits -= 10;
    if (user.credits <= 0) user.isCreditAvailable = false;

    if (!Array.isArray(user.notes)) {
      user.notes = [];
    }

    user.notes.push(notes._id);

    await user.save();

    return res.status(200).json({
      data: aiResponse,
      noteId: notes._id,
      creditsLeft: user.credits,
      photoUrl,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error:
        "This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.",
      message: error.message,
    });
  }
};
