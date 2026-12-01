import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useDispatch } from "react-redux";
import {
  askTutor,
  clearTutorConversation,
  getTutorConversation,
} from "../services/api";
import { updateCredits } from "../redux/userSlice";

const DEFAULT_PROMPTS = [
  "Explain Krebs cycle (MBBS)",
  "Solve x^2 - 5x + 6 = 0 step by step",
  "Explain Newton's 2nd law with formula",
  "Explain El Nino effect in Geography",
];

const AGENT_DOMAINS = [
  "📐 Math",
  "⚛️ Physics",
  "🧪 Chemistry",
  "🧬 Biology",
  "🩺 MBBS",
  "🏛️ History",
  "🌍 Geography",
];

const StudyTutor = ({ noteId = "home", notesContext = "" }) => {
  const dispatch = useDispatch();
  const [tutorInput, setTutorInput] = useState("");
  const [tutorMessages, setTutorMessages] = useState([]);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorError, setTutorError] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const [activeAgentBadge, setActiveAgentBadge] = useState("🎓 Smart Router");

  useEffect(() => {
    let active = true;

    getTutorConversation(noteId || "home")
      .then((data) => {
        if (!active) return;
        setTutorError("");
        setConversationId(data.conversationId || null);
        setTutorMessages(data.messages || []);
        if (data.activeAgent && data.activeAgent !== "general") {
          setActiveAgentBadge(`🤖 ${data.activeAgent.toUpperCase()} Agent`);
        } else {
          setActiveAgentBadge("🎓 Smart Router");
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [noteId]);

  const handleAskTutor = async (customQuestion) => {
    const q = (customQuestion ?? tutorInput).trim();
    if (!q || tutorLoading) return;

    setTutorError("");
    const nextMessages = [...tutorMessages, { role: "user", text: q }];
    setTutorMessages(nextMessages);
    if (!customQuestion) setTutorInput("");
    setTutorLoading(true);

    try {
      const res = await askTutor({
        question: q,
        notesContext,
        noteId: noteId === "home" ? null : noteId,
        conversationId,
        history: tutorMessages,
      });

      if (res.conversationId) setConversationId(res.conversationId);
      if (res.agentBadge) setActiveAgentBadge(res.agentBadge);
      if (typeof res.creditsLeft === "number") {
        dispatch(updateCredits(res.creditsLeft));
      }

      setTutorMessages([
        ...nextMessages,
        {
          role: "assistant",
          text: res.answer,
          agentBadge: res.agentBadge,
          switchedFrom: res.switchedFrom,
          toolsUsed: res.toolsUsed,
          cached: res.cached,
        },
      ]);
    } catch (err) {
      setTutorError(
        err?.response?.data?.message || "Failed to get answer from AI Tutor.",
      );
    } finally {
      setTutorLoading(false);
    }
  };

  const handleClearTutor = async () => {
    try {
      await clearTutorConversation(noteId || "home");
    } catch {
      // ignore
    }
    setTutorMessages([]);
    setConversationId(null);
    setActiveAgentBadge("🎓 Smart Router");
    setTutorError("");
  };

  return (
    <section
      className="rounded-2xl bg-gradient-to-br from-black/90 via-black/85 to-black/95
        backdrop-blur-2xl border border-white/10 p-6 md:p-8 text-white
        shadow-[0_20px_45px_rgba(0,0,0,0.65)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h2 className="text-xl font-bold">🤖 AI Study Tutor Agent</h2>
          <p className="text-xs text-gray-300 mt-1">
            Automatically routes your question to the right subject specialist with multi-turn memory.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 border border-white/15 text-gray-200">
            💎 -10 / query
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/20 border border-indigo-400/30 text-indigo-200">
            {activeAgentBadge}
          </span>
          {tutorMessages.length > 0 && (
            <button
              type="button"
              onClick={handleClearTutor}
              className="px-3 py-1 rounded-full text-xs bg-white/10 hover:bg-white/20 text-gray-300 transition cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {AGENT_DOMAINS.map((domain) => (
          <span
            key={domain}
            className="px-2.5 py-0.5 rounded-md text-[11px] bg-white/5 border border-white/10 text-gray-300"
          >
            {domain}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {DEFAULT_PROMPTS.map((quickPrompt) => (
          <button
            key={quickPrompt}
            type="button"
            disabled={tutorLoading}
            onClick={() => handleAskTutor(quickPrompt)}
            className="px-3 py-1.5 rounded-full text-xs bg-white/10 hover:bg-white/20 border border-white/15 text-gray-200 transition cursor-pointer disabled:opacity-50"
          >
            {quickPrompt}
          </button>
        ))}
      </div>

      {tutorMessages.length > 0 && (
        <div className="space-y-3 mb-5 max-h-96 overflow-y-auto pr-1">
          {tutorMessages.map((msg, idx) => (
            <div
              key={idx}
              className={`rounded-xl px-4 py-3 text-sm ${
                msg.role === "user"
                  ? "bg-indigo-600/30 border border-indigo-400/30 ml-8 text-white"
                  : "bg-white/10 border border-white/10 mr-4 text-gray-100"
              }`}
            >
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-[11px] uppercase tracking-wider text-gray-400">
                  {msg.role === "user"
                    ? "You"
                    : msg.agentBadge || msg.agentUsed || "AI Tutor"}
                </span>
                {msg.switchedFrom && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/30">
                    Switched from {msg.switchedFrom}
                  </span>
                )}
                {msg.toolsUsed?.length > 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                    Tools: {msg.toolsUsed.join(", ")}
                  </span>
                )}
                {msg.cached && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-200 border border-sky-400/30">
                    Cached
                  </span>
                )}
              </div>
              {msg.role === "assistant" ? (
                <div className="prose prose-invert prose-sm max-w-none">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              ) : (
                <p>{msg.text}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {tutorError && <p className="text-xs text-red-300 mb-3">{tutorError}</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAskTutor();
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
        <input
          type="text"
          value={tutorInput}
          onChange={(e) => setTutorInput(e.target.value)}
          placeholder="Ask any Math, Physics, Chemistry, Biology, MBBS, History, or Geography question..."
          className="flex-1 rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/30"
        />
        <button
          type="submit"
          disabled={tutorLoading || !tutorInput.trim()}
          className="px-6 py-3 rounded-xl bg-white text-black text-sm font-semibold hover:bg-gray-200 disabled:opacity-50 transition cursor-pointer shrink-0"
        >
          {tutorLoading ? "Thinking..." : "Ask Tutor"}
        </button>
      </form>
    </section>
  );
};

export default StudyTutor;
