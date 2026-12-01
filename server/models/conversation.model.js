import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },
    text: {
      type: String,
      required: true,
    },
    agentUsed: {
      type: String,
      default: "general",
    },
    collaboratedAgents: {
      type: [String],
      default: [],
    },
    toolsUsed: {
      type: [String],
      default: [],
    },
    switchedFrom: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

const conversationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
      required: true,
      index: true,
    },
    noteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Notes",
      default: null,
      index: true,
    },
    activeAgent: {
      type: String,
      default: "general",
    },
    messages: {
      type: [messageSchema],
      default: [],
    },
  },
  { timestamps: true },
);

conversationSchema.index({ user: 1, noteId: 1 });

const Conversation = mongoose.model("Conversation", conversationSchema);
export default Conversation;
