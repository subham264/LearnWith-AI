import React, { useState } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import TopicForm from "../components/TopicForm";
import Sidebar from "../components/Sidebar";
import FinalResult from "../components/FinalResult";

const Notes = () => {
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);

  const credits = userData?.credits ?? 0;

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 px-6 py-8">
      <motion.header
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-10 rounded-2xl bg-black/80 backdrop-blur-xl border border-white/10 px-8 py-6 shadow-[0_20px_45px_rgba(0,0,0,0.6)] flex flex-col md:flex-row md:items-center items-start justify-between gap-4"
      >
        <div onClick={() => navigate("/")} className="cursor-pointer">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-white via-gray-300 to-white bg-clip-text text-transparent">
            LearnWithAi
          </h1>

          <p className="text-sm text-gray-300 mt-1">
            Ai-Powered notes & revision
          </p>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <button
            onClick={() => navigate("/pricing")}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-sm cursor-pointer"
          >
            <span>💎 {credits}</span>

            <motion.span
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.97 }}
              className="ml-2 h-5 w-5 flex items-center justify-center rounded-full bg-white text-black text-xs font-bold"
            >
              ➕
            </motion.span>
          </button>

          <button
            onClick={() => navigate("/history")}
            className="px-4 py-3 rounded-full text-sm font-medium bg-white/10 border border-white/20 text-white hover:bg-white/20 transition flex items-center gap-2 cursor-pointer"
          >
            📚 Your Notes
          </button>
        </div>
      </motion.header>

      <motion.div className="mb-2">
        <TopicForm
          loading={loading}
          setLoading={setLoading}
          setResult={setResult}
          setError={setError}
        />
      </motion.div>

      {!result && (
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="h-64 rounded-2xl flex flex-col items-center justify-center bg-white/60 backdrop-blur-lg border border-dashed border-gray-300 text-gray-500 shadow-inner"
        >
          <span className="text-4xl mb-3">📘</span>

          <p className="text-sm">Generated notes will appear here</p>

          {error && <p className="mt-3 text-red-500 text-sm">{error}</p>}
        </motion.div>
      )}
      <br />
      <br />

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col lg:grid lg:grid-cols-4 gap-6"
        >
          <div className="lg:col-span-1">
            <Sidebar result={result} />
          </div>

          <div className="lg:col-span-3 rounded-2xl bg-white shadow-[0_15px_40px_rgba(0,0,0,0.15)]">
            <FinalResult result={result} />
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Notes;
