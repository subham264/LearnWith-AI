import { GoogleGenAI } from "@google/genai";

const getGeminiModels = () => {
  const primary = process.env.GEMINI_MODEL || "gemini-3-flash-preview";
  return [primary, "gemini-3.8-flash"].filter(
    (m, i, arr) => m && arr.indexOf(m) === i,
  );
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const callGemini = async ({
  contents,
  systemInstruction,
  responseMimeType,
  temperature = 0.4,
  retries = 0,
  timeoutMs = 20000,
}) => {
  let lastError;
  const payload = {
    contents,
    generationConfig: {
      temperature,
      ...(responseMimeType ? { responseMimeType } : {}),
    },
    ...(systemInstruction
      ? { systemInstruction: { parts: [{ text: systemInstruction }] } }
      : {}),
  };

  for (const model of getGeminiModels()) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(timeoutMs),
        });

        if (!response.ok) {
          const errText = await response.text();
          if (
            (response.status === 429 || response.status >= 500) &&
            attempt < retries
          ) {
            await sleep(500 * (attempt + 1));
            continue;
          }
          lastError = new Error(errText);
          if (response.status === 404 || response.status === 429 || response.status >= 500) {
            console.warn(`Model ${model} failed (${response.status}), trying fallback...`);
            break;
          }
          throw lastError;
        }

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
          throw new Error("No text returned from Gemini");
        }
        return text;
      } catch (error) {
        lastError = error;
        if (error.name === "TimeoutError" || error.name === "AbortError") {
          console.warn(`Model ${model} timed out after ${timeoutMs}ms, trying fallback...`);
          break;
        }
        if (attempt < retries) {
          await sleep(500 * (attempt + 1));
        }
      }
    }
  }

  console.error("Gemini Fetch Error:", lastError?.message);
  throw new Error("Gemini API fetch failed");
};

export const generateGeminiResponse = async (prompt, retries = 2) => {
  const text = await callGemini({
    contents: [{ parts: [{ text: prompt }] }],
    responseMimeType: "application/json",
    temperature: 0.4,
    retries,
  });

  const cleanText = text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  try {
    return JSON.parse(cleanText);
  } catch {
    const start = cleanText.indexOf("{");
    const end = cleanText.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(cleanText.slice(start, end + 1));
    }
    throw new Error("Invalid JSON returned from Gemini");
  }
};

export const generateGeminiChatResponse = async ({
  systemInstruction,
  contents,
  temperature = 0.5,
}) => {
  return callGemini({
    contents,
    systemInstruction,
    temperature,
    retries: 2,
  });
};

const fetchEducationalFallbackImage = async (query, topic = "") => {
  const trySummary = async (title) => {
    if (!title) return null;
    try {
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.trim().replace(/\s+/g, "_"))}`,
        { headers: { "User-Agent": "LearnWithAI/1.0 (educational-app)" } },
      );
      if (!res.ok) return null;
      const data = await res.json();
      return data?.originalimage?.source || data?.thumbnail?.source || null;
    } catch {
      return null;
    }
  };

  // 1. Try exact topic Wikipedia summary first (most accurate)
  const exactImg = await trySummary(topic);
  if (exactImg) return exactImg;

  const cleanQuery = String(topic || query || "")
    .replace(/\b(labeled|diagram|illustration|textbook|schematic|chart|of|the|in|and|showing|process)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  const searchTerms = [
    topic?.trim(),
    cleanQuery,
    cleanQuery.split(" ").slice(0, 2).join(" "),
  ].filter((t, i, arr) => t && arr.indexOf(t) === i);

  // 2. Try Wikipedia article search (sorted by relevance)
  for (const term of searchTerms) {
    try {
      const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(term)}&gsrlimit=5&prop=pageimages&piprop=thumbnail&pithumbsize=900&format=json&origin=*`;
      const res = await fetch(url, {
        headers: { "User-Agent": "LearnWithAI/1.0 (educational-app)" },
      });
      if (!res.ok) continue;
      const data = await res.json();
      const pages = Object.values(data?.query?.pages || {}).sort(
        (a, b) => (a.index ?? 999) - (b.index ?? 999),
      );
      const withImg = pages.find((p) => p?.thumbnail?.source);
      if (withImg?.thumbnail?.source) {
        return withImg.thumbnail.source;
      }
    } catch {
      // try next term
    }
  }

  // 3. Try Wikimedia Commons file/diagram search
  for (const term of searchTerms) {
    try {
      const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(term)}&gsrlimit=5&prop=imageinfo&iiprop=url|mime&iiurlwidth=900&format=json&origin=*`;
      const res = await fetch(url, {
        headers: { "User-Agent": "LearnWithAI/1.0 (educational-app)" },
      });
      if (!res.ok) continue;
      const data = await res.json();
      const pages = Object.values(data?.query?.pages || {}).sort(
        (a, b) => (a.index ?? 999) - (b.index ?? 999),
      );
      const imgPage = pages.find((p) => {
        const info = p?.imageinfo?.[0];
        return (
          info?.thumburl &&
          info?.mime &&
          /^image\/(png|jpeg|jpg|webp|svg\+xml)$/i.test(info.mime)
        );
      });
      if (imgPage?.imageinfo?.[0]?.thumburl) {
        return imgPage.imageinfo[0].thumburl;
      }
    } catch {
      // try next term
    }
  }

  return null;
};

const generateSvgFallbackImage = async (prompt, topic) => {
  try {
    const svgText = await callGemini({
      contents: [
        {
          parts: [
            {
              text: `Generate a clean, self-contained educational SVG diagram (width="800" height="450", white background, clear labels, boxes, arrows, colors) illustrating: ${topic || prompt}. Return ONLY raw <svg ...>...</svg> markup with no markdown fences.`,
            },
          ],
        },
      ],
      temperature: 0.3,
      retries: 1,
    });
    const match = svgText.match(/<svg[\s\S]*<\/svg>/i);
    if (match) {
      const base64 = Buffer.from(match[0], "utf8").toString("base64");
      return `data:image/svg+xml;base64,${base64}`;
    }
  } catch (err) {
    console.warn("SVG fallback failed:", err.message);
  }
  return null;
};

export const generateGeminiImage = async (prompt, topic = "") => {
  const apiKey =
    process.env.GEMINI_IMAGE_API_KEY || process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const model = process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image";

      const response = await ai.models.generateContent({
        model,
        config: {
          responseModalities: ["IMAGE"],
        },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Create a clean, clear, student-friendly educational diagram/illustration on a light background for: ${prompt}`,
              },
            ],
          },
        ],
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      const imagePart = parts.find((p) => p.inlineData?.data);

      if (imagePart?.inlineData?.data) {
        const mimeType = imagePart.inlineData.mimeType || "image/png";
        return `data:${mimeType};base64,${imagePart.inlineData.data}`;
      }
    } catch (err) {
      console.warn("Gemini image generation unavailable, using educational fallback:", err.message);
    }
  }

  const fallbackUrl = await fetchEducationalFallbackImage(prompt, topic);
  if (fallbackUrl) return fallbackUrl;

  const svgUrl = await generateSvgFallbackImage(prompt, topic);
  if (svgUrl) return svgUrl;

  throw new Error("No image could be generated or found");
};
