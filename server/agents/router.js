import { generateGeminiChatResponse } from "../services/gemini.services.js";
import { getAgent, listAgents } from "./registry.js";

const scoreAgentForText = (agent, lowerText) => {
  if (!lowerText || !agent.keywords?.length) return 0;
  let score = 0;
  for (const kw of agent.keywords) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "i");
    if (regex.test(lowerText)) {
      score += kw.includes(" ") ? 3 : 2;
    }
  }
  return score;
};

export const routeQuery = ({
  question,
  notesContext = "",
  previousAgent = "general",
}) => {
  const lowerQuestion = (question || "").toLowerCase();
  const lowerContext = (notesContext || "").toLowerCase().slice(0, 3000);

  const specialists = listAgents().filter((a) => a.id !== "general");

  const scored = specialists
    .map((agent) => {
      const qScore = scoreAgentForText(agent, lowerQuestion) * 2;
      const ctxScore = scoreAgentForText(agent, lowerContext);
      const continuityBonus =
        agent.id === previousAgent && qScore === 0 ? 1.5 : 0;
      return {
        agent,
        qScore,
        totalScore: qScore + ctxScore + continuityBonus,
      };
    })
    .sort((a, b) => b.totalScore - a.totalScore);

  const top = scored[0];
  const second = scored[1];

  // If no domain matched at all, keep previous specialist if it was non-general for follow-ups, else general
  if (!top || top.totalScore === 0) {
    const fallbackId =
      previousAgent && previousAgent !== "general" ? previousAgent : "general";
    return {
      primaryAgent: getAgent(fallbackId),
      collaborators: [],
      switchedFrom: null,
    };
  }

  // Multi-agent collaboration when two distinct specialists both match strongly in the question
  const collaborators = [];
  if (second && top.qScore >= 2 && second.qScore >= 2) {
    collaborators.push(second.agent);
  }

  const switchedFrom =
    previousAgent && previousAgent !== top.agent.id ? previousAgent : null;

  return {
    primaryAgent: top.agent,
    collaborators,
    switchedFrom,
  };
};

const formatToolContext = (toolResults) => {
  if (!toolResults.length) return "";
  return (
    "\n\nVERIFIED TOOL OUTPUTS (use these exact values):\n" +
    toolResults.map((t) => `- [${t.tool}] ${t.summary}`).join("\n")
  );
};

export const executeRoutedAgents = async ({
  question,
  notesContext = "",
  history = [],
  previousAgent = "general",
}) => {
  const { primaryAgent, collaborators, switchedFrom } = routeQuery({
    question,
    notesContext,
    previousAgent,
  });

  const allAgents = [primaryAgent, ...collaborators];
  const toolResults = [];
  const seenTools = new Set();

  for (const agent of allAgents) {
    for (const res of agent.runTools(question)) {
      if (!seenTools.has(res.tool + res.summary)) {
        seenTools.add(res.tool + res.summary);
        toolResults.push(res);
      }
    }
  }

  const toolsUsed = Array.from(new Set(toolResults.map((t) => t.tool)));
  const recentHistory = Array.isArray(history) ? history.slice(-8) : [];
  const contents = [
    ...recentHistory.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: String(msg.text || "") }],
    })),
    { role: "user", parts: [{ text: question.trim() }] },
  ];

  const baseContext = notesContext
    ? `\n\nCURRENT NOTES CONTEXT:\n${notesContext.slice(0, 8000)}`
    : "";
  const toolContext = formatToolContext(toolResults);

  // Single specialist execution
  if (collaborators.length === 0) {
    const answer = await generateGeminiChatResponse({
      systemInstruction: `${primaryAgent.systemPrompt}${toolContext}${baseContext}`,
      contents,
      temperature: 0.45,
    });

    return {
      answer,
      activeAgent: primaryAgent.id,
      agentBadge: primaryAgent.badge,
      collaboratedAgents: [],
      toolsUsed,
      switchedFrom,
    };
  }

  // Multi-agent collaboration: single fast unified synthesis combining all selected specialists
  const combinedInstructions = allAgents
    .map((agent) => `[${agent.badge}]\n${agent.systemPrompt}`)
    .join("\n\n");

  const synthesizedAnswer = await generateGeminiChatResponse({
    systemInstruction: `You are LearnWithAI's Collaborative Specialist Team (${allAgents.map((a) => a.name).join(" + ")}).
Synthesize the expertise of all participating specialists below into ONE fast, cohesive, exam-ready Markdown response.${toolContext}${baseContext}

SPECIALIST ROLES:
${combinedInstructions}`,
    contents,
    temperature: 0.4,
  });

  return {
    answer: synthesizedAnswer,
    activeAgent: primaryAgent.id,
    agentBadge: allAgents.map((a) => a.badge).join(" + "),
    collaboratedAgents: allAgents.map((a) => a.id),
    toolsUsed,
    switchedFrom,
  };
};
