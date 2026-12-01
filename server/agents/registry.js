import {
  evaluateMathExpression,
  lookupChemistryReference,
  lookupMedicalReference,
  lookupPhysicsConstants,
} from "./tools.js";

const AGENT_REGISTRY = new Map();

export const registerAgent = (agent) => {
  AGENT_REGISTRY.set(agent.id, agent);
};

export const getAgent = (id) =>
  AGENT_REGISTRY.get(id) || AGENT_REGISTRY.get("general");

export const listAgents = () => Array.from(AGENT_REGISTRY.values());

registerAgent({
  id: "math",
  name: "Math Agent",
  badge: "📐 Math Agent",
  keywords: [
    "math", "algebra", "calculus", "derivative", "integral", "integration",
    "differentiation", "matrix", "matrices", "determinant", "trigonometry",
    "geometry", "probability", "statistics", "equation", "polynomial",
    "quadratic", "logarithm", "vector", "limit", "theorem", "proof",
    "calculate", "solve", "jee math",
  ],
  systemPrompt:
    "You are a specialist Mathematics Tutor. Show clear step-by-step derivations, state formulas explicitly, verify arithmetic, and highlight common exam mistakes.",
  runTools: (query) => [evaluateMathExpression(query)].filter(Boolean),
});

registerAgent({
  id: "physics",
  name: "Physics Agent",
  badge: "⚛️ Physics Agent",
  keywords: [
    "physics", "force", "velocity", "acceleration", "momentum", "energy",
    "thermodynamics", "entropy", "optics", "refraction", "lens", "circuit",
    "current", "voltage", "resistance", "magnetic", "electromagnetic",
    "quantum", "relativity", "wave", "frequency", "gravity", "kinematics",
    "torque", "newton", "joule", "watt", "si unit",
  ],
  systemPrompt:
    "You are a specialist Physics Tutor. Explain physical intuition first, write governing laws/equations with proper SI units, and walk through numericals step by step.",
  runTools: (query) =>
    [lookupPhysicsConstants(query), evaluateMathExpression(query)].filter(Boolean),
});

registerAgent({
  id: "chemistry",
  name: "Chemistry Agent",
  badge: "🧪 Chemistry Agent",
  keywords: [
    "chemistry", "organic", "inorganic", "stoichiometry", "mole", "molarity",
    "ph", "acid", "base", "buffer", "titration", "redox", "oxidation",
    "reduction", "orbital", "hybridization", "periodic", "enthalpy",
    "gibbs", "equilibrium", "kinetics", "electrochemistry", "isomer",
    "alkane", "benzene", "reaction mechanism",
  ],
  systemPrompt:
    "You are a specialist Chemistry Tutor. Balance chemical equations, explain reaction mechanisms and electron flow clearly, and state conditions (temperature, catalyst, solvent).",
  runTools: (query) =>
    [lookupChemistryReference(query), evaluateMathExpression(query)].filter(Boolean),
});

registerAgent({
  id: "biology",
  name: "Biology Agent",
  badge: "🧬 Biology Agent",
  keywords: [
    "biology", "cell", "mitosis", "meiosis", "dna", "rna", "genetics",
    "evolution", "photosynthesis", "respiration", "enzyme", "ecosystem",
    "taxonomy", "botany", "zoology", "neuron", "hormone", "immunity",
    "transcription", "translation", "mendel", "neet biology",
  ],
  systemPrompt:
    "You are a specialist Biology Tutor. Break down biological pathways step by step, highlight key structures/functions, and include exam-friendly mnemonics.",
  runTools: () => [],
});

registerAgent({
  id: "medical",
  name: "Medical / MBBS Agent",
  badge: "🩺 Medical / MBBS Agent",
  keywords: [
    "mbbs", "anatomy", "physiology", "biochemistry", "pathology",
    "pharmacology", "microbiology", "forensic", "psm", "medicine",
    "surgery", "obgyn", "pediatrics", "clinical", "diagnosis", "treatment",
    "syndrome", "patient", "ecg", "abg", "drug", "mechanism of action",
    "contraindication", "side effect", "neet pg", "usmle", "cranial nerve",
    "anemia", "hypertension", "diabetes", "osmolality", "anion gap", "gcs",
  ],
  systemPrompt:
    "You are a specialist MBBS / Medical Tutor. Structure answers clinically when relevant (Etiology/Pathophysiology -> Clinical Features -> Investigations -> Management), highlight drug mechanisms/contraindications, and include high-yield exam pearls & mnemonics.",
  runTools: (query) =>
    [lookupMedicalReference(query), evaluateMathExpression(query)].filter(Boolean),
});

registerAgent({
  id: "history",
  name: "History & Civics Agent",
  badge: "🏛️ History & Civics Agent",
  keywords: [
    "history", "civilization", "empire", "revolution", "war", "treaty",
    "dynasty", "colonial", "independence", "constitution", "parliament",
    "democracy", "amendment", "article", "polity", "ancient", "medieval",
    "modern history", "timeline", "revolt", "french revolution", "mughal",
  ],
  systemPrompt:
    "You are a specialist History & Civics Tutor. Present events chronologically with clear causes, turning points, key dates/figures, and consequences for exam answers.",
  runTools: () => [],
});

registerAgent({
  id: "geography",
  name: "Geography Agent",
  badge: "🌍 Geography Agent",
  keywords: [
    "geography", "climate", "monsoon", "plate tectonics", "volcano",
    "earthquake", "river", "delta", "soil", "biome", "latitude",
    "longitude", "atmosphere", "ocean current", "el nino", "erosion",
    "glacier", "population", "agriculture", "mineral", "map",
  ],
  systemPrompt:
    "You are a specialist Geography Tutor. Explain spatial patterns, physical processes, and human-environment interactions using clear comparisons and real-world examples.",
  runTools: () => [],
});

registerAgent({
  id: "general",
  name: "General Study Tutor",
  badge: "🎓 General Study Tutor",
  keywords: [],
  systemPrompt:
    "You are LearnWithAI's expert Study Tutor. Help the student understand the current notes clearly and concisely with structured Markdown bullet points, examples, and exam tips.",
  runTools: (query) => [evaluateMathExpression(query)].filter(Boolean),
});
