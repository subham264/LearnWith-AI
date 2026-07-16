import React from "react";
import { motion } from "motion/react";
import logo from "../assets/logo.png";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { serverUrl } from "../App";
import { setUserData } from "../redux/userSlice";
import axios from "axios";

const Footer = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const handleSignOut = async () => {
    try {
      await axios.get(serverUrl + "/api/auth/logOut", {
        withCredentials: true,
      });
      dispatch(setUserData(null));
      navigate("/auth");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="z-10 mx-6 mt-24
      rounded-2xl bg-gradient-to-br from-black/90 via-black/80 to-black/90
      backdrop-blur-2xl border border-white/10
      px-6 py-6 shadow-[0_20px_45px_rgba(0,0,0,0.75)]"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        <motion.div
          whileHover={{ rotateX: 6, rotateY: -6 }}
          style={{ transformStyle: "preserve-3d" }}
          className="flex flex-col gap-4 transform-gpu"
        >
          <div
            className="flex items-center gap-3 cursor-pointer"
            style={{ transform: "translateZ(20px)" }}
          >
            <img src={logo} alt="logo" className="w-9 h-9" />
            <span
              className="
            text-lg font-semibold bg-gradient-to-br from-white via-gray-300 to-white
            bg-clip-text text-transparent"
            >
              Learn <span className="text-gray-400">With AI</span>
            </span>
          </div>

          <p className="text-sm text-gray-300 max-w-sm">
            Learn With AI helps students generate exam-focused notes, revision
            material,diagrams,and printable PDFs using AI.
          </p>
        </motion.div>

        <div className="text-center">
          <h1 className="text-sm font-semibold text-white mb-4 cursor-pointer">
            Quick Links
          </h1>
          <ul>
            <li
              onClick={() => navigate("/notes")}
              className="text-gray-300 hover:text-white transition-colors cursor-pointer"
            >
              Notes
            </li>
            <li
              onClick={() => navigate("/history")}
              className="text-gray-300 hover:text-white transition-colors cursor-pointer"
            >
              History
            </li>
            <li
              onClick={() => navigate("/Pricing")}
              className="text-gray-300 hover:text-white transition-colors cursor-pointer"
            >
              Add Credits
            </li>
          </ul>
        </div>

        <div className="text-center">
          <h1 className="text-sm font-semibold text-white mb-4 cursor-pointer">
            Support & Account
          </h1>
          <ul>
            <li
              onClick={() => navigate("/auth")}
              className="text-gray-300 hover:text-white transition-colors cursor-pointer"
            >
              SignIn
            </li>
            <li
              onClick={handleSignOut}
              className="text-red-400 hover:text-red-300 transition-colors cursor-pointer"
            >
              SignOut
            </li>
            <li className="text-gray-300 hover:text-white transition-colors cursor-pointer">
              Subhamverma5478@gmail.com
            </li>
          </ul>
        </div>
      </div>
      <div className="my-6 h-px bg-white/10 "></div>
      <p className="text-sm text-gray-500 text-center">
        0{new Date().getFullYear()} LearnWithAI. All Rights Reserved.
      </p>
    </motion.div>
  );
};

export default Footer;
