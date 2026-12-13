import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    action: { type: String, required: true, trim: true },
    entityType: {
      type: String,
      enum: ["Lead", "Client", "Project", "Task", "Milestone", "User", "SupportTicket"],
      required: true,
      index: true,
    },
    entityId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    summary: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

activitySchema.index({ createdAt: -1 });

export const Activity = mongoose.model("Activity", activitySchema);
