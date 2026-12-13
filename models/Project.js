import mongoose from "mongoose";

const projectDocumentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    size: { type: String, default: "—" },
    clientVisible: { type: Boolean, default: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Project name is required"], trim: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: "Client", required: true, index: true },
    description: { type: String, trim: true, default: "" },
    projectType: { type: String, trim: true, default: "Web Application" },
    startDate: { type: Date, required: [true, "Start date is required"] },
    deadline: { type: Date, required: [true, "Deadline is required"], index: true },
    budget: { type: Number, min: 0, default: 0 },
    manager: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    developers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    status: {
      type: String,
      enum: ["Planning", "In Progress", "On Hold", "Review", "Completed"],
      default: "Planning",
      index: true,
    },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    documents: [projectDocumentSchema],
  },
  { timestamps: true }
);

projectSchema.index({ developers: 1, status: 1 });
projectSchema.index({ client: 1, status: 1 });

export const Project = mongoose.model("Project", projectSchema);
