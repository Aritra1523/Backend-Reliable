import mongoose from "mongoose";

const supportTicketSchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: "Client", required: true, index: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["Feedback", "Support", "Change Request"], default: "Feedback" },
    subject: { type: String, required: [true, "Subject is required"], trim: true, maxlength: 200 },
    message: { type: String, required: [true, "Message details are required"], trim: true, maxlength: 3000 },
    status: { type: String, enum: ["Pending", "In Progress", "Completed"], default: "Pending", index: true },
    response: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

export const SupportTicket = mongoose.model("SupportTicket", supportTicketSchema);
