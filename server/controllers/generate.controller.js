import Notes from "../models/notes.model.js";
import UserModel from "../models/user.model.js";
import Conversation from "../models/conversation.model.js";
import {
  generateGeminiImage,
  generateGeminiResponse,
} from "../services/gemini.services.js";
import { buildPrompt } from "../utils/PromptBuilder.js";
import { executeRoutedAgents } from "../agents/router.js";
import {
  buildCacheKey,
  CACHE_POLICIES,
  cacheGet,
  cacheSet,
} from "../services/redis.service.js";

const BASE_OPERATION_COST = 10;
const IMAGE_GENERATION_EXTRA_COST = 5;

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

    const totalCost =
      BASE_OPERATION_COST + (includePhoto ? IMAGE_GENERATION_EXTRA_COST : 0);

    const user = await UserModel.findById(req.userId);
    if (!user) {
      return res.status(400).json({ message: "user is not found" });
    }

    if (user.credits < totalCost) {
      user.isCreditAvailable = user.credits >= BASE_OPERATION_COST;
      await user.save();
      return res.status(403).json({
        message: `Insufficient credits (requires ${totalCost} credits)`,
      });
    }

    const cacheKey = buildCacheKey("notes", {
      topic: topic.trim().toLowerCase(),
      classLevel: classLevel || "",
      examType: examType || "",
      revisionMode,
      includeDiagram,
      includeChart,
      includePhoto,
    });

    let aiResponse = await cacheGet(cacheKey);
    if (!aiResponse) {
      const prompt = buildPrompt({
        topic,
        classLevel,
        examType,
        revisionMode,
        includeDiagram,
        includeChart,
        includePhoto,
      });

      aiResponse = await generateGeminiResponse(prompt);
      await cacheSet(cacheKey, aiResponse, CACHE_POLICIES.NOTES_TTL_SEC);
    }

    let photoUrl = null;
    if (includePhoto && aiResponse.photoPrompt) {
      try {
        photoUrl = await generateGeminiImage(aiResponse.photoPrompt, topic);
      } catch (err) {
        console.error("Gemini image generation failed:", err.message);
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

    user.credits = Math.max(0, user.credits - totalCost);
    if (user.credits < BASE_OPERATION_COST) user.isCreditAvailable = false;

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

const resolveNoteId = (raw) => (!raw || raw === "home" ? null : raw);

export const askTutor = async (req, res) => {
  try {
    const {
      question,
      notesContext = "",
      noteId = null,
      conversationId = null,
      history = [],
    } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({ message: "Question is required" });
    }

    const cleanQuestion = question.trim();
    const resolvedNoteId = resolveNoteId(noteId);

    const user = await UserModel.findById(req.userId);
    if (!user) {
      return res.status(400).json({ message: "User is not found" });
    }
    if (user.credits < BASE_OPERATION_COST) {
      user.isCreditAvailable = false;
      await user.save();
      return res.status(403).json({
        message: `Insufficient credits (requires ${BASE_OPERATION_COST} credits)`,
      });
    }

    let conversation = null;
    if (conversationId) {
      conversation = await Conversation.findOne({
        _id: conversationId,
        user: req.userId,
      });
    } else {
      conversation = await Conversation.findOne({
        user: req.userId,
        noteId: resolvedNoteId,
      });
    }

    if (!conversation) {
      conversation = new Conversation({
        user: req.userId,
        noteId: resolvedNoteId,
        activeAgent: "general",
        messages: [],
      });
    }

    const previousAgent = conversation.activeAgent || "general";
    const effectiveHistory =
      conversation.messages.length > 0 ? conversation.messages : history;

    const tutorCacheKey = buildCacheKey("tutor", {
      q: cleanQuestion.toLowerCase(),
      noteId: resolvedNoteId || "home",
      previousAgent,
      turns: effectiveHistory.length,
    });

    let routedResult = await cacheGet(tutorCacheKey);
    let cached = Boolean(routedResult);

    if (!routedResult) {
      routedResult = await executeRoutedAgents({
        question: cleanQuestion,
        notesContext,
        history: effectiveHistory,
        previousAgent,
      });
      await cacheSet(tutorCacheKey, routedResult, CACHE_POLICIES.TUTOR_TTL_SEC);
    }

    conversation.activeAgent = routedResult.activeAgent;
    conversation.messages.push(
      {
        role: "user",
        text: cleanQuestion,
        agentUsed: routedResult.activeAgent,
      },
      {
        role: "assistant",
        text: routedResult.answer,
        agentUsed: routedResult.activeAgent,
        collaboratedAgents: routedResult.collaboratedAgents || [],
        toolsUsed: routedResult.toolsUsed || [],
        switchedFrom: routedResult.switchedFrom || null,
      },
    );

    await conversation.save();

    user.credits = Math.max(0, user.credits - BASE_OPERATION_COST);
    if (user.credits < BASE_OPERATION_COST) user.isCreditAvailable = false;
    await user.save();

    return res.status(200).json({
      ...routedResult,
      conversationId: conversation._id,
      creditsLeft: user.credits,
      cached,
    });
  } catch (error) {
    console.error("askTutor error:", error);
    return res.status(500).json({
      message: "AI Tutor is temporarily busy. Please try again.",
    });
  }
};

export const getConversation = async (req, res) => {
  try {
    const resolvedNoteId = resolveNoteId(req.params.noteId);
    const conversation = await Conversation.findOne({
      user: req.userId,
      noteId: resolvedNoteId,
    });

    if (!conversation) {
      return res.status(200).json({
        conversationId: null,
        activeAgent: "general",
        messages: [],
      });
    }

    return res.status(200).json({
      conversationId: conversation._id,
      activeAgent: conversation.activeAgent,
      messages: conversation.messages,
    });
  } catch (error) {
    console.error("getConversation error:", error);
    return res.status(500).json({ message: "Failed to load conversation" });
  }
};

export const clearConversation = async (req, res) => {
  try {
    const resolvedNoteId = resolveNoteId(req.params.noteId);
    await Conversation.findOneAndDelete({
      user: req.userId,
      noteId: resolvedNoteId,
    });
    return res.status(200).json({ message: "Conversation cleared" });
  } catch (error) {
    console.error("clearConversation error:", error);
    return res.status(500).json({ message: "Failed to clear conversation" });
  }
};
