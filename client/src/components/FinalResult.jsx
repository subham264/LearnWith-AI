import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import mermaid from "mermaid";
import MermaidSetup from "./MermaidSetup";
import RechartSetUp from "./ReChart";
import { downloadPdf } from "../services/api";

const markDownComponents = {
  h1: ({ children }) => (
    <h1 className="text-2xl font-bold text-indigo-700 mt-6 mb-4 border-b pb-2">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-xl font-semibold text-indigo-700 mt-5 mb-3">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-lg font-semibold text-gray-800 mt-4 mb-2">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="text-gray-700 leading-relaxed mb-3">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="list-disc ml-6 space-y-1 text-gray-700">{children}</ul>
  ),
  li: ({ children }) => <li className="marker:text-indigo-500">{children}</li>,
};

const FinalResult = ({ result }) => {
  const [quickRevision, setQuickRevision] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});

  if (
    !result ||
    !result.subTopics ||
    !result.questions ||
    !result.questions.short ||
    !result.questions.long ||
    result.questions.diagram === undefined ||
    !result.revisionPoints
  ) {
    return null;
  }

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(result.notes || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  const handleDownloadPdf = async () => {
    if (pdfLoading) return;
    setPdfLoading(true);
    try {
      await downloadPdf(result);
    } catch (err) {
      console.error("PDF download failed:", err);
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div className="mt-6 p-3 space-y-10 bg-white">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          📘 Generated Notes
        </h2>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setQuickRevision(!quickRevision)}
            className={`
            px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
              quickRevision
                ? "bg-green-600 text-white"
                : "bg-green-100 text-green-700 hover:bg-green-200"
            }
            `}
          >
            {quickRevision ? "Exit Revision Mode" : "Quick Revision(5min)"}
          </button>

          <button
            onClick={handleCopyMarkdown}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-800 hover:bg-gray-200 transition cursor-pointer"
          >
            {copied ? "✓ Copied!" : "📋 Copy Notes"}
          </button>

          <button
            onClick={handleDownloadPdf}
            disabled={pdfLoading}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
          >
            {pdfLoading ? "Generating PDF..." : "⬇️ Download PDF"}
          </button>
        </div>
      </div>
      {!quickRevision && (
        <section>
          <SectionHeader icon="⭐" title="Sub Topics" color="indigo" />
          {Object.entries(result.subTopics).map(([start, topics]) => (
            <div
              key={start}
              className="mb-2 rounded-lg bg-gray-20 border border-gray-100 p-3"
            >
              <p className="font-medium text-indigo-600 mb-1">
                {start} Priority
              </p>
              <ul className="list-disc ml-6 text-gray-700">
                {topics.map((topic, index) => (
                  <li key={index}>{topic}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
      {!quickRevision && (
        <section>
          <SectionHeader icon="📝" title="Detailed Notes " color="purple" />
          <div className="bg-white border-gray-100 border border-gray-200 rounded-xl p-6">
            <ReactMarkdown components={markDownComponents}>
              {result.notes}
            </ReactMarkdown>
          </div>
        </section>
      )}
      {quickRevision && (
        <section className="rounded-xl bg-gradient-to-br from-green-100 to-green-50 border border-green-200 p-6">
          <SectionHeader icon="⚡" title="Exam Quick Revision" color="green" />
          <ul className="list-disc ml-6 space-y-2 text-gray-700">
            {result.revisionPoints.map((point, index) => (
              <li key={index}>{point}</li>
            ))}
          </ul>
        </section>
      )}
      {result.diagram?.data && (
        <section>
          <SectionHeader icon="📊" title="Exam Diagrams" color="cyan" />

          <MermaidSetup diagram={result.diagram.data} />
          <p className="text-xs text-gray-500 mt-2">
            ℹ️ If you need this diagram for future reference or revision, you can
            save it by taking a screenshot.
          </p>
        </section>
      )}
      {result.charts?.length > 0 && (
        <section>
          <SectionHeader icon="📈" title="Visual Charts" color="indigo" />
          <RechartSetUp charts={result.charts} />
          <p className="text-xs text-gray-500 mt-2">
            ℹ️ If you need this chart for future reference or revision, you can
            save it by taking a screenshot.
          </p>
        </section>
      )}
      {result.charts && result.charts.length === 0 && (
        <p className="text-sm text-gray-400 italic">
          📉 Charts are not relevant for this topic.
        </p>
      )}
      <section>
        <SectionHeader icon="❓" title="Important Questions" color="rose" />

        <p className="font-medium"> Short Questions:</p>
        <ul className="list-disc ml-6 text-gray-700">
          {result.questions.short.map((topic, index) => (
            <li key={index}>{topic}</li>
          ))}
        </ul>

        <p className="font-medium mt-4"> Long Questions:</p>
        <ul className="list-disc ml-6 text-gray-700">
          {result.questions.long.map((topic, index) => (
            <li key={index}>{topic}</li>
          ))}
        </ul>

        <p className="font-medium mt-4"> Diagram Questions:</p>
        <ul className="list-disc ml-6 text-gray-700">
          {Array.isArray(result.questions.diagram) ? (
            result.questions.diagram.map((topic, index) => (
              <li key={index}>{topic}</li>
            ))
          ) : (
            <li>{result.questions.diagram}</li>
          )}
        </ul>
      </section>
      {result.photoUrl ? (
        <section>
          <SectionHeader icon="🖼️" title="Visual Reference" color="blue" />
          <div className="flex justify-center bg-white border border-gray-100 rounded-xl p-4">
            <img
              src={result.photoUrl}
              alt={result.photoPrompt || "AI generated visual reference"}
              className="rounded-lg shadow-md max-w-full h-auto max-h-[500px] object-contain"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>
          <p className="text-sm text-gray-400 italic mt-2">
            ℹ️ Images may not be acurate as AI need specific prompt to generate
            them.
          </p>
        </section>
      ) : (
        result.photoPrompt && (
          <section>
            <SectionHeader icon="🖼️" title="Visual Reference" color="blue" />
            <div className="bg-gray-50 border border-dashed border-gray-300 rounded-xl p-6 text-center">
              <p className="text-sm text-gray-500 italic">
                Photo generation was requested but couldn't be completed for
                this topic.
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Prompt used: "{result.photoPrompt}"
              </p>
            </div>
          </section>
        )
      )}
      {result.mcqs?.length > 0 && (
        <section>
          <SectionHeader icon="🧠" title="Practice Quiz (MCQs)" color="purple" />
          <div className="space-y-4">
            {result.mcqs.map((mcq, qIdx) => {
              const chosen = selectedAnswers[qIdx];
              const isAnswered = chosen !== undefined;
              return (
                <div
                  key={qIdx}
                  className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 space-y-3"
                >
                  <p className="font-medium text-gray-900">
                    {qIdx + 1}. {mcq.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {mcq.options?.map((opt, oIdx) => {
                      const isCorrect = oIdx === mcq.answerIndex;
                      const isSelected = chosen === oIdx;
                      let btnStyle =
                        "bg-white border-gray-200 text-gray-800 hover:border-indigo-400";
                      if (isAnswered) {
                        if (isCorrect) {
                          btnStyle =
                            "bg-green-50 border-green-500 text-green-800 font-medium";
                        } else if (isSelected) {
                          btnStyle =
                            "bg-red-50 border-red-400 text-red-700";
                        } else {
                          btnStyle = "bg-white border-gray-200 text-gray-400";
                        }
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() =>
                            setSelectedAnswers((prev) => ({
                              ...prev,
                              [qIdx]: oIdx,
                            }))
                          }
                          className={`text-left px-3 py-2 rounded-lg border text-sm transition cursor-pointer ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && mcq.explanation && (
                    <p className="text-xs text-gray-600 bg-white rounded-lg border border-gray-200 px-3 py-2">
                      <span className="font-semibold">Explanation:</span>{" "}
                      {mcq.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

function SectionHeader({ icon, title, color }) {
  const colors = {
    indigo: "from-indigo-100 to-indigo-50 text-indigo-700",
    purple: "from-purple-100 to-purple-50 text-purple-700",
    blue: "from-blue-100 to-blue-50 text-blue-700",
    green: "from-green-100 to-green-50 text-green-700",
    cyan: "from-cyan-100 to-cyan-50 text-cyan-700",
    rose: "from-rose-100 to-rose-50 text-rose-700",
  };
  return (
    <div
      className={`
      mb-4 px-4 py-2 rounded-lg bg-gradient-to-r ${colors[color]}
      font-semibold flex items-center gap-2
      `}
    >
      <span>{icon}</span>
      <span>{title}</span>
    </div>
  );
}

export default FinalResult;
