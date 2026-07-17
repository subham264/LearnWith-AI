import jwt from "jsonwebtoken";

const isAuth = async (req, res, next) => {
  try {
    // पहले cookie से token लो
    let token = req.cookies?.token;

    // cookie में न मिले तो Authorization header से लो (mobile fallback)
    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(400).json({
        message: "Token is not found",
      });
    }

    let verifyToken = jwt.verify(token, process.env.JWT_SECRET);
    if (!verifyToken) {
      return res.status(400).json({
        message: "user doesn't have valid token",
      });
    }

    req.userId = verifyToken.userId;
    next();
  } catch (error) {
    console.log("AUTH ERROR:", error);
    return res.status(500).json({
      message: `is auth error ${error}`,
    });
  }
};

export default isAuth;