import express from "express";
import isAuth from "../middleware/isAuth.js";
import {
  generateNotesLimiter,
  tutorLimiter,
} from "../middleware/rateLimit.js";
import {
  askTutor,
  clearConversation,
  generateNotes,
  getConversation,
} from "../controllers/generate.controller.js";
import { getMyNotes, getSingleNotes } from "../controllers/notes.controller.js";

const notesRouter = express.Router();

notesRouter.post("/generate-notes", isAuth, generateNotesLimiter, generateNotes);
notesRouter.post("/ask-tutor", isAuth, tutorLimiter, askTutor);
notesRouter.get("/conversation/:noteId", isAuth, getConversation);
notesRouter.delete("/conversation/:noteId", isAuth, clearConversation);
notesRouter.get("/getnotes", isAuth, getMyNotes);
notesRouter.get("/:id", isAuth, getSingleNotes);

export default notesRouter;
