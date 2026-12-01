import express from "express";
import dotenv from "dotenv";
import connectDB from "./utils/db.js";
import authRouter from "./routes/auth.route.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import userRouter from "./routes/user.route.js";
import notesRouter from "./routes/generate.route.js";
import pdfRouter from "./routes/pdfDownload.route.js";
import creditRouter from "./routes/credits.route.js";
import { stripeWebhook } from "./controllers/credits.controller.js";

dotenv.config();

const app = express();

app.post(
  "/api/credits/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhook,
);

const envOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const allowedOrigins = [
  "https://learnwith-aiclient-q61v.onrender.com",
  "https://learnwith-ai.amplify.app",
  "https://preview-i7s3--learnwith-ai.amplify.app",
  "http://localhost:5173",
  "http://localhost:3000",
  ...envOrigins,
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/[a-z0-9-]+--learnwith-ai\.amplify\.app$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  }),
);
app.use(express.json());
app.use(cookieParser());

const endpoint = process.env.AWS_LAMBDA_HTTP_ENDPOINT;
const [endpointHost, endpointPort] = endpoint ? endpoint.split(":") : [];
const PORT = Number(endpointPort) || process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.json({ message: "Hello from server!" });
});

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/notes", notesRouter);
app.use("/api/pdf", pdfRouter);
app.use("/api/credits", creditRouter);

const onListen = () => {
  console.log(`server is running on ${endpointHost || "0.0.0.0"}:${PORT}`);
  connectDB();
};

if (endpointHost) {
  app.listen(PORT, endpointHost, onListen);
} else {
  app.listen(PORT, onListen);
}
