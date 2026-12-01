import UserModel from "../models/user.model.js";
import { getToken } from "../utils/token.js";

export const googleAuth = async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }
    let user = await UserModel.findOne({ email });
    if (!user) {
      user = await UserModel.create({ name: name || "User", email });
    }
    let token = await getToken(user._id);
    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({ ...user.toObject(), token });
  } catch (error) {
    console.error("googleAuth error:", error);
    return res.status(500).json({ message: "Google authentication failed" });
  }
};

export const logOut = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
    });

    return res.status(200).json({
      message: "Logout Successfully",
    });
  } catch (error) {
    console.error("logOut error:", error);
    return res.status(500).json({
      message: "Logout failed",
    });
  }
};
