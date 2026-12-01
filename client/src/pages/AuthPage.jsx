import React, { useEffect, useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { motion } from "framer-motion";
import { auth, provider } from "../utils/firebase.js";
import {
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
} from "firebase/auth";
import axios from "axios";
import { useDispatch } from "react-redux";
import { serverUrl } from "../App.jsx";
import { setUserData } from "../redux/userSlice.js";

function getReadableAuthError(error) {
  const code = error?.code;
  if (code === "auth/popup-closed-by-user") {
    return "Sign-in popup was closed before completing login.";
  }
  if (code === "auth/cancelled-popup-request") {
    return "Sign-in request was cancelled. Please try again.";
  }
  if (code === "auth/unauthorized-domain") {
    return `This domain (${window.location.hostname}) is not authorized in Firebase Console.`;
  }
  if (code === "auth/network-request-failed") {
    return "Network error while contacting Google/Firebase. Check your connection.";
  }
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Google sign-in failed. Please try again."
  );
}

function AuthPage() {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [slowServer, setSlowServer] = useState(false);
  const [authError, setAuthError] = useState("");

  const completeBackendAuth = async (firebaseUser) => {
    const name = firebaseUser.displayName || "User";
    const email = firebaseUser.email;

    const timer = setTimeout(() => setSlowServer(true), 3500);
    try {
      const result = await axios.post(
        serverUrl + "/api/auth/google",
        { name, email },
        { withCredentials: true, timeout: 60000 },
      );

      if (result.data.token) {
        localStorage.setItem("token", result.data.token);
      }

      dispatch(setUserData(result.data));
    } finally {
      clearTimeout(timer);
      setSlowServer(false);
    }
  };

  useEffect(() => {
    let active = true;
    const checkRedirectResult = async () => {
      try {
        const response = await getRedirectResult(auth);
        if (response?.user && active) {
          setLoading(true);
          await completeBackendAuth(response.user);
        }
      } catch (error) {
        console.error(error);
        if (active) setAuthError(getReadableAuthError(error));
      } finally {
        if (active) setLoading(false);
      }
    };
    checkRedirectResult();
    return () => {
      active = false;
    };
  }, [dispatch]);

  const handleGoogleAuth = async () => {
    if (loading) return;
    setAuthError("");
    setLoading(true);
    try {
      const response = await signInWithPopup(auth, provider);
      await completeBackendAuth(response.user);
    } catch (error) {
      console.error(error);
      if (error?.code === "auth/popup-blocked") {
        try {
          await signInWithRedirect(auth, provider);
          return;
        } catch (redirectError) {
          console.error(redirectError);
          setAuthError(getReadableAuthError(redirectError));
        }
      } else {
        setAuthError(getReadableAuthError(error));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen overflow-hidden bg-white text-black px-8">
      <motion.header
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1 }}
        className="max-w-7xl mx-auto mt-8
          rounded-2xl bg-black/80 backdrop-blur-xl
          border border-white/10
          px-8 py-6 shadow-[0_20px_45px_rgba(0,0,0,0.6)]"
      >
        <h1
          className="text-2xl font-bold bg-gradient-to-r from-white via-gray-300 to-white
            bg-clip-text text-transparent"
        >
          LearnWithAi
        </h1>
        <p className="text-sm text-gray-300 mt-1">
          Ai-Powered notes & revision
        </p>
      </motion.header>

      <main className="max-w-7xl mx-auto py-10 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
        {/* LEFT CONTENT */}
        <motion.div
          initial={{ opacity: 0, x: -60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          <h1
            className="text-5xl lg:text-6xl font-extrabold leading-tight
              bg-gradient-to-br from-gray-900 via-gray-600 to-gray-900
              bg-clip-text text-transparent"
          >
            Unlock Smart <br /> AI Notes
          </h1>
          <motion.button
            onClick={handleGoogleAuth}
            disabled={loading}
            whileHover={
              loading
                ? undefined
                : {
                    y: -10,
                    rotateX: 8,
                    rotateY: -8,
                    scale: 1.07,
                  }
            }
            whileTap={loading ? undefined : { scale: 0.95 }}
            transition={{ type: "spring", stiffness: "200", damping: "18" }}
            className="mt-10 px-10 py-3 rounded-xl
              flex items-center gap-3 bg-gradient-to-br from-black/90 via-black/80 to-black/90
              border border-white/10
              text-white font-semibold text-lg
              shadow-[0_10px_25px_rgba(0,0,0,0.7)]
              disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            <FcGoogle size={22} />
            {loading ? "Signing in..." : "Continue with Google"}
          </motion.button>

          {loading && slowServer && (
            <p className="mt-3 text-sm text-gray-600">
              Waking up server, this can take up to 30 seconds on first load...
            </p>
          )}

          {authError && (
            <p
              role="alert"
              className="mt-4 max-w-xl rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
            >
              {authError}
            </p>
          )}

          <p
            className="mt-6 max-w-xl text-lg bg-gradient-to-br from-gray-700 via-gray-600/80 to-gray-900
              bg-clip-text text-transparent"
          >
            You get <span className="font-bold">200 Free Credits</span> to
            create notes, project notes, charts, graphs and download clean PDFs
            — instantly using AI.
          </p>
          <br />
          <p className="mt-4 text-sm text-gray-500">
            Start with 200 free credits. Upgrade anytime for more credits.
            Instant access.
          </p>
        </motion.div>

        {/* RIGHT CONTENT */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          <Feature
            icon="🎁"
            title="200 Credits"
            description="Generate notes without paying"
          />
          <Feature icon="📙" title="Exam Notes" description="Revision-ready" />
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
            description="Generate Acurate images instantly"
          />
        </div>
      </main>
    </div>
  );
}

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

export default AuthPage;
