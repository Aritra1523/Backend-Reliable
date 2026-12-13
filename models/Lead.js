import mongoose from "mongoose";

const leadNoteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Lead name is required"], trim: true },
    company: { type: String, required: [true, "Company name is required"], trim: true },
    email: { type: String, required: [true, "Lead email is required"], lowercase: true, trim: true, index: true },
    phone: { type: String, required: [true, "Phone number is required"], trim: true },
    requiredService: { type: String, required: [true, "Required service is required"], trim: true },
    budget: { type: Number, min: 0, default: 0 },
    message: { type: String, trim: true, default: "" },
    source: {
      type: String,
      enum: ["Website Enquiry", "LinkedIn", "Referral", "Cold Outreach", "Partner"],
      default: "Website Enquiry",
      index: true,
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    followUpDate: { type: Date, default: null, index: true },
    status: {
      type: String,
      enum: ["New", "Contacted", "Qualified", "Proposal Sent", "Converted", "Lost"],
      default: "New",
      index: true,
    },
    notes: [leadNoteSchema],
    convertedClient: { type: mongoose.Schema.Types.ObjectId, ref: "Client", default: null },
    convertedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

leadSchema.index({ status: 1, createdAt: -1 });

export const Lead = mongoose.model("Lead", leadSchema);
