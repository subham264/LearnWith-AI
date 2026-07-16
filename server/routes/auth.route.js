import express from "express";
import { logOut, googleAuth } from "../controllers/auth.controller.js";

const authRouter = express.Router();

authRouter.post("/google", googleAuth);

authRouter.get("/logout", logOut);

export default authRouter;
