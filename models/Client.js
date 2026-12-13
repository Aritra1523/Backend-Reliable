import mongoose from "mongoose";

const clientSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Primary contact name is required"], trim: true },
    companyName: { type: String, required: [true, "Company name is required"], trim: true, index: true },
    email: { type: String, required: [true, "Client email is required"], unique: true, lowercase: true, trim: true },
    phone: { type: String, required: [true, "Phone number is required"], trim: true },
    address: { type: String, trim: true, default: "" },
    website: { type: String, trim: true, default: "" },
    industry: { type: String, trim: true, default: "Software & Technology" },
    status: { type: String, enum: ["Active", "Pending", "Inactive"], default: "Active", index: true },
    notes: { type: String, trim: true, default: "" },
    convertedFromLead: { type: mongoose.Schema.Types.ObjectId, ref: "Lead", default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

clientSchema.index({ companyName: "text", name: "text", email: "text", industry: "text" });

export const Client = mongoose.model("Client", clientSchema);
