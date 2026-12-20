import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signToken } from "../utils/auth.js";

const router = Router();

const demoUser = {
  companyId: "company-build-vihar",
  name: "Admin User",
  email: "admin@buildvihar.com",
  mobile: "+91 98765 43210",
  role: "admin",
  passwordHash: "$2a$10$yTajLO8KluIbSoSV1Mj2GuJqE6DM/uDcjb8qN2npvgJ4fr6PrCw9i",
};

router.post("/login", async (req, res) => {
  const { email, password, mobile } = req.body || {};

  if ((!email && !mobile) || !password) {
    return res.status(400).json({ message: "Email/mobile and password are required" });
  }

  const normalizedEmail = String(email || "").toLowerCase();
  const normalizedMobile = String(mobile || "").replace(/\s+/g, "");

  let user = await User.findOne({
    $or: [{ email: normalizedEmail }, { mobile: normalizedMobile || undefined }],
  });

  const isDemoLogin =
    normalizedEmail === demoUser.email.toLowerCase() ||
    normalizedMobile === demoUser.mobile.replace(/\s+/g, "");

  if (!user && isDemoLogin && (await bcrypt.compare(password, demoUser.passwordHash))) {
    user = {
      _id: "demo-user",
      companyId: demoUser.companyId,
      name: demoUser.name,
      email: demoUser.email,
      mobile: demoUser.mobile,
      role: demoUser.role,
      authProvider: "local",
    };
  }

  if (user) {
    const validPassword = await bcrypt.compare(password, user.passwordHash || demoUser.passwordHash);
    if (!validPassword) {
      return res.status(401).json({ message: "Invalid email/mobile or password" });
    }
  }

  if (!user) {
    return res.status(401).json({ message: "Invalid email/mobile or password" });
  }

  const token = signToken(user);
  return res.json({
    token,
    user: {
      _id: user._id,
      companyId: user.companyId,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      role: user.role,
      authProvider: user.authProvider || "local",
    },
    message: "Login successful",
  });
});

router.post("/send-otp", (req, res) => {
  const { mobile } = req.body || {};
  if (!mobile) {
    return res.status(400).json({ message: "Mobile number is required" });
  }

  const otp = "123456";
  return res.json({
    success: true,
    otp,
    message: `OTP sent to ${mobile}`,
  });
});

router.post("/verify-otp", (req, res) => {
  const { mobile, otp } = req.body || {};
  if (!mobile || !otp) {
    return res.status(400).json({ message: "Mobile number and OTP are required" });
  }

  if (otp === "123456") {
    const user = {
      _id: "otp-user",
      companyId: "company-build-vihar",
      name: "Mobile User",
      email: "mobile@buildvihar.com",
      mobile,
      role: "admin",
    };
    const token = signToken(user);
    return res.json({ token, user, message: "OTP verified successfully" });
  }

  return res.status(401).json({ message: "Invalid OTP" });
});

router.post("/google-login", async (req, res) => {
  const { email, name } = req.body || {};
  if (!email) {
    return res.status(400).json({ message: "Google email is required" });
  }

  let user = await User.findOne({ email: String(email).toLowerCase() });
  if (!user) {
    user = await User.create({
      companyId: "company-build-vihar",
      name: name || "Google User",
      email: String(email).toLowerCase(),
      mobile: "",
      passwordHash: await bcrypt.hash("google-login", 10),
      role: "admin",
      authProvider: "google",
    });
  }

  const token = signToken(user);
  return res.json({ token, user: { ...user.toObject(), authProvider: "google" }, message: "Google login successful" });
});

router.get("/users", async (_req, res) => {
  const users = await User.find({ companyId: "company-build-vihar" }).sort({ createdAt: -1 });
  res.json(users);
});

router.get("/me", async (req, res) => {
  const bearer = req.headers.authorization || "";
  const token = bearer.startsWith("Bearer ") ? bearer.replace("Bearer ", "") : "";

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const jwt = await import("jsonwebtoken");
    const payload = jwt.default.verify(token, process.env.JWT_SECRET || "build-vihar-dev-secret");
    return res.json({ user: payload });
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
});

export default router;
