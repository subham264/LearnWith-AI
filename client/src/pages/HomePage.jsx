import React from "react";
import Navbar from "../components/Navbar";
import { motion, transform } from "motion/react";
import img from "../assets/page.png";
import Footer from "../components/Footer";
import StudyTutor from "../components/StudyTutor";
import { useNavigate } from "react-router-dom";

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen overflow-hidden bg-white text-black">
      <Navbar />
      {/* top */}
      <section className="max-w-7xl mx-auto px-8 pt-32 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div>
          <motion.div
            initial={{ opacity: 0, y: -60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            whileHover={{ rotateX: 6, rotateY: -6 }}
            className="transform-gpu"
            style={{ transformStyle: "preserve-3d" }}
          >
            <motion.h1
              className="text-5xl lg:text-6xl font-extrabold leading-tight
                bg-gradient-to-br from-black/90 via-black/60 to-black/90
                bg-clip-text text-transparent"
              whileHover={{ y: -4 }}
              style={{
                transform: "translateZ(40px)",
                textShadow: "0 18px 40px rgba(0,0,0,0.25)",
              }}
            >
              Create Smart <br /> AI Notes
            </motion.h1>
            <motion.p
              whileHover={{ y: -2 }}
              style={{
                transform: "translateZ(40px)",
                textShadow: "0 18px 40px rgba(0,0,0,0.25)",
              }}
              className="mt-6 max-w-xl text-lg
            bg-gradient-to-br from-gray-700 via-gray-500/80 to-gray-700 bg-clip-text text-transparent
            "
            >
              Generate exam-focused notes, project documentation, flow diagrams
              and revision-ready content using AI - faster, cleaner and smarter.
            </motion.p>
          </motion.div>
          <motion.button
            onClick={() => navigate("/notes")}
            whileHover={{
              scale: 1.07,
            }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: "200", damping: "18" }}
            className="mt-10 px-10 py-3 rounded-xl
              flex items-center gap-3 bg-gradient-to-br from-black/90 via-black/80 to-black/90
              border border-white/10
              text-white font-semibold text-lg
              shadow-[0_10px_25px_rgba(0,0,0,0.7)]"
          >
            Get Started
          </motion.button>
        </div>
        <motion.div
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          whileHover={{ y: -12, rotateX: 6, rotateY: -6, scale: 1.05 }}
          className="transform-gpu mix-blend-multiply"
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className="overflow-hidden">
            <img
              src={img}
              alt="img"
              style={{ transform: "translateZ(35px)" }}
            />
          </div>
        </motion.div>
      </section>

      {/* ai study tutor */}
      <section className="max-w-6xl mx-auto px-8 mt-20">
        <StudyTutor noteId="home" />
      </section>

      {/* bottom */}
      <section className="max-w-6xl mx-auto px-8 mt-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        <Feature
          icon="📘"
          title="Exam Notes"
          description="High-yield exam-oriented notes"
        />
        <Feature
          icon="📁"
          title="Project Notes"
          description="Well-structured documentation for assignments & projects"
        />
        <Feature
          icon="📊"
          title="Charts & Graphs"
          description="Auto-generated diagrams, charts and flow graphs"
        />
        <Feature
          icon="📩"
          title="Free PDF Downloads"
          description="Download clean, printable PDFs instantly"
        />
        <Feature
          icon="🖼️"
          title="Free Image Downloads"
          description="Generate accurate images instantly"
        />
      </section>
      <Footer />
    </div>
  );
};

function Feature({ icon, title, description }) {
  return (
    <motion.div
      whileHover={{
        y: -12,
        rotateX: 8,
        rotateY: -8,
        scale: 1.07,
      }}
      transition={{ type: "spring", stiffness: "200", damping: "18" }}
      className="relative rounded-2xl p-6
        bg-gradient-to-br from-black/90 via-black/80 to-black/90
        backdrop-blur-2xl border border-white/10
        shadow-[0_20px_45px_rgba(0,0,0,0.7)] text-white"
      style={{ transformStyle: "preserve-3d" }}
    >
      <div className="relative z-10" style={{ transform: "translateZ(30px)" }}>
        <div className="text-4xl mb-3">{icon}</div>
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-sm">{description}</p>
      </div>
    </motion.div>
  );
}

export default HomePage;
