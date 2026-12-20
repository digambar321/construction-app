import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    companyId: { type: String, default: "company-build-vihar" },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    mobile: { type: String, default: "" },
    passwordHash: { type: String, default: "" },
    role: { type: String, default: "admin" },
    authProvider: { type: String, default: "local" },
    status: { type: String, default: "active" },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", userSchema);
