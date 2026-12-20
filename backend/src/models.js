import mongoose from "mongoose";

const { Schema } = mongoose;

export const Company = mongoose.model(
  "Company",
  new Schema(
    {
      name: { type: String, required: true },
      email: String,
      phone: String,
      address: String,
      status: { type: String, default: "ACTIVE" },
    },
    { timestamps: true }
  )
);

export const User = mongoose.model(
  "User",
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
      name: { type: String, required: true },
      email: { type: String, required: true },
      role: { type: String, default: "admin" },
      status: { type: String, default: "ACTIVE" },
    },
    { timestamps: true }
  )
);

export const Client = mongoose.model(
  "Client",
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
      name: { type: String, required: true },
      email: String,
      phone: String,
      companyName: String,
      status: { type: String, default: "ACTIVE" },
    },
    { timestamps: true }
  )
);

export const Project = mongoose.model(
  "Project",
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
      clientId: { type: Schema.Types.ObjectId, ref: "Client" },
      name: { type: String, required: true },
      siteAddress: String,
      contractValue: { type: Number, default: 0 },
      status: { type: String, default: "PLANNING" },
    },
    { timestamps: true }
  )
);
