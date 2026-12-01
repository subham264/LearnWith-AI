import React, { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import History from "./pages/History";
import Notes from "./pages/Notes";
import Pricing from "./pages/Pricing";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailed from "./pages/PaymentFailed";
import { getCurrentUser } from "./services/api.js";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

export const serverUrl =
  import.meta.env.VITE_SERVER_URL || "https://learnwith-aiserver.onrender.com";

function App() {
  const dispatch = useDispatch();
  useEffect(() => {
    getCurrentUser(dispatch);
  }, [dispatch]);

  const { userData, authLoading } = useSelector((state) => state.user);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white px-6">
        <div
          className="flex flex-col items-center gap-4 rounded-2xl
            bg-gradient-to-br from-black/90 via-black/80 to-black/90
            backdrop-blur-2xl border border-white/10
            px-10 py-8 shadow-[0_20px_45px_rgba(0,0,0,0.65)] text-white"
        >
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/20 border-t-white" />
          <div className="text-center">
            <h1 className="text-xl font-bold bg-gradient-to-r from-white via-gray-300 to-white bg-clip-text text-transparent">
              LearnWithAi
            </h1>
            <p className="mt-1 text-xs text-gray-300">
              Preparing your workspace...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={userData ? <HomePage /> : <Navigate to="/auth" replace />}
      />
      <Route
        path="/auth"
        element={userData ? <Navigate to="/" replace /> : <AuthPage />}
      />

      <Route
        path="/history"
        element={userData ? <History /> : <Navigate to="/auth" replace />}
      />
      <Route
        path="/notes"
        element={userData ? <Notes /> : <Navigate to="/auth" replace />}
      />
      <Route
        path="/pricing"
        element={userData ? <Pricing /> : <Navigate to="/auth" replace />}
      />
      <Route path="/payment-success" element={<PaymentSuccess />} />
      <Route path="/payment-failed" element={<PaymentFailed />} />
    </Routes>
  );
}

export default App;
