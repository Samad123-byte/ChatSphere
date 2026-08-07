import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const protectRoute = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;

    if (!token) {
      return res.status(401).json({
        message: "Unauthorized: no token provided",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "Unauthorized: user not found",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Protect route error:", error.message);

    return res.status(401).json({
      message: "Unauthorized: invalid or expired token",
    });
  }
};
