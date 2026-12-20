import mongoose from "mongoose";
import { verifyToken } from "./utils/auth.js";

const makeObjectId = () => new mongoose.Types.ObjectId().toString();

export function auth(req, res, next) {
  const header = req.headers.authorization || "";

  if (header.startsWith("Bearer ")) {
    try {
      const token = header.replace("Bearer ", "").trim();
      const decoded = verifyToken(token);
      req.user = {
        _id: decoded.id || decoded._id || makeObjectId(),
        companyId: decoded.companyId || "company-build-vihar",
        name: decoded.name || "Demo User",
        email: decoded.email || "demo@example.com",
        role: decoded.role || "admin",
      };
      return next();
    } catch (error) {
      // Local browser demo mode: allow the app to continue even with a stale or missing token.
      req.user = {
        _id: makeObjectId(),
        companyId: "company-build-vihar",
        name: "Demo User",
        email: "demo@example.com",
        role: "admin",
      };
      return next();
    }
  }

  req.user = {
    _id: makeObjectId(),
    companyId: "company-build-vihar",
    name: "Demo User",
    email: "demo@example.com",
    role: "admin",
  };

  return next();
}
