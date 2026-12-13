import mongoose from "mongoose";

const milestoneSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    title: { type: String, required: [true, "Milestone title is required"], trim: true },
    description: { type: String, trim: true, default: "" },
    dueDate: { type: Date, required: [true, "Target date is required"] },
    status: { type: String, enum: ["Pending", "In Progress", "Completed"], default: "Pending", index: true },
    order: { type: Number, default: 0 },
    clientVisible: { type: Boolean, default: true },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

milestoneSchema.index({ project: 1, order: 1, dueDate: 1 });

export const Milestone = mongoose.model("Milestone", milestoneSchema);
