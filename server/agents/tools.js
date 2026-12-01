export const evaluateMathExpression = (query) => {
  const match = query.match(/([0-9]+(?:\.[0-9]+)?(?:\s*[+\-*/^]\s*[0-9]+(?:\.[0-9]+)?)+)/);
  if (!match) return null;

  const rawExpr = match[1].trim();
  const normalized = rawExpr.replace(/\^/g, "**");
  if (!/^[0-9+\-*/().\s*]+$/.test(normalized)) return null;

  try {
    const fn = new Function(`"use strict"; return (${normalized});`);
    const result = fn();
    if (typeof result === "number" && Number.isFinite(result)) {
      return {
        tool: "math_evaluator",
        summary: `${rawExpr} = ${result}`,
      };
    }
  } catch {
    return null;
  }
  return null;
};

const PHYSICS_CONSTANTS = [
  { keys: ["gravity", "gravitational acceleration", "free fall", "projectile"], value: "g = 9.81 m/s^2" },
  { keys: ["speed of light", "photon", "relativity", "wavelength"], value: "c = 3.00 x 10^8 m/s" },
  { keys: ["planck", "quantum", "photon energy"], value: "h = 6.626 x 10^-34 J*s" },
  { keys: ["boltzmann", "kinetic theory", "entropy"], value: "k_B = 1.381 x 10^-23 J/K" },
  { keys: ["universal gravitational", "newton law of gravitation", "orbit"], value: "G = 6.674 x 10^-11 N*m^2/kg^2" },
  { keys: ["gas constant", "ideal gas", "thermodynamics"], value: "R = 8.314 J/(mol*K)" },
  { keys: ["electron", "charge", "coulomb"], value: "e = 1.602 x 10^-19 C" },
];

export const lookupPhysicsConstants = (query) => {
  const lower = query.toLowerCase();
  const hits = PHYSICS_CONSTANTS.filter((item) =>
    item.keys.some((k) => lower.includes(k)),
  ).map((item) => item.value);

  if (hits.length === 0) return null;
  return {
    tool: "physics_constants",
    summary: `Reference SI constants: ${hits.join("; ")}`,
  };
};

const CHEMISTRY_REFS = [
  { keys: ["stp", "molar volume", "ideal gas"], value: "Molar volume at STP = 22.4 L/mol; R = 0.0821 L*atm/(mol*K)" },
  { keys: ["avogadro", "mole", "moles"], value: "N_A = 6.022 x 10^23 mol^-1" },
  { keys: ["faraday", "electrochemistry", "nernst"], value: "F = 96,485 C/mol" },
  { keys: ["ph", "poh", "buffer", "henderson"], value: "pH + pOH = 14 (at 25 C); pH = pKa + log([A-]/[HA])" },
];

export const lookupChemistryReference = (query) => {
  const lower = query.toLowerCase();
  const hits = CHEMISTRY_REFS.filter((item) =>
    item.keys.some((k) => lower.includes(k)),
  ).map((item) => item.value);

  if (hits.length === 0) return null;
  return {
    tool: "chemistry_reference",
    summary: `Reference chemistry data: ${hits.join("; ")}`,
  };
};

const MEDICAL_REFS = [
  { keys: ["abg", "acid", "alkalosis", "acidosis", "bicarbonate"], value: "Normal ABG: pH 7.35-7.45, PaCO2 35-45 mmHg, HCO3- 22-26 mEq/L" },
  { keys: ["sodium", "hyponatremia", "hypernatremia", "osmolality"], value: "Normal Na+: 135-145 mEq/L; Serum Osmolality = 2*Na + Glucose/18 + BUN/2.8 (275-295 mOsm/kg)" },
  { keys: ["potassium", "hypokalemia", "hyperkalemia"], value: "Normal K+: 3.5-5.0 mEq/L" },
  { keys: ["anion gap", "metabolic acidosis"], value: "Anion Gap = Na+ - (Cl- + HCO3-), normal 8-12 mEq/L" },
  { keys: ["hemoglobin", "anemia", "hb"], value: "Normal Hb: Male 13.5-17.5 g/dL, Female 12.0-15.5 g/dL" },
  { keys: ["burn", "parkland", "tbsa", "fluid"], value: "Parkland Formula = 4 mL * weight(kg) * %TBSA (half in first 8h, half in next 16h)" },
  { keys: ["gcs", "glasgow", "coma"], value: "GCS = Eye (1-4) + Verbal (1-5) + Motor (1-6), max 15, <=8 intubate" },
];

export const lookupMedicalReference = (query) => {
  const lower = query.toLowerCase();
  const hits = MEDICAL_REFS.filter((item) =>
    item.keys.some((k) => lower.includes(k)),
  ).map((item) => item.value);

  if (hits.length === 0) return null;
  return {
    tool: "clinical_reference",
    summary: `Reference clinical values: ${hits.join("; ")}`,
  };
};
