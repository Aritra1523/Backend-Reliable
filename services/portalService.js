import { Project } from "../models/Project.js";
import { Milestone } from "../models/Milestone.js";
import { Task } from "../models/Task.js";
import { SupportTicket } from "../models/SupportTicket.js";
import { ApiError } from "../utils/ApiError.js";
import { createNotification, notifyRoles, logActivity } from "./activityService.js";

function assertClientAccount(user) {
  if (user.role !== "client" || !user.clientId) {
    throw new ApiError(403, "Client portal access requires an active linked client account.");
  }
}

export async function getClientPortalOverview(user) {
  assertClientAccount(user);

  const projects = await Project.find({ client: user.clientId })
    .populate("manager", "name email")
    .sort({ createdAt: -1 })
    .lean();

  const projectIds = projects.map((p) => p._id);

  const [milestones, taskSummaryRaw, tickets] = await Promise.all([
    Milestone.find({ project: { $in: projectIds }, clientVisible: true })
      .sort({ order: 1, dueDate: 1 })
      .lean(),
    Task.aggregate([
      { $match: { project: { $in: projectIds } } },
      {
        $group: {
          _id: "$project",
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] } },
        },
      },
    ]),
    SupportTicket.find({ client: user.clientId })
      .populate("project", "name")
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const taskSummaryMap = new Map(taskSummaryRaw.map((t) => [t._id.toString(), t]));

  const portalProjects = projects.map((project) => {
    const pid = project._id.toString();
    const summary = taskSummaryMap.get(pid) || { total: 0, completed: 0 };
    return {
      _id: project._id,
      name: project.name,
      description: project.description,
      projectType: project.projectType,
      status: project.status,
      progress: project.progress,
      startDate: project.startDate,
      deadline: project.deadline,
      manager: project.manager,
      documents: (project.documents || []).filter((doc) => doc.clientVisible),
      milestones: milestones.filter((m) => m.project.toString() === pid),
      taskSummary: { total: summary.total, completed: summary.completed },
    };
  });

  return { projects: portalProjects, tickets };
}

export async function submitClientTicket(payload, user) {
  assertClientAccount(user);

  const project = await Project.findOne({ _id: payload.project, client: user.clientId });
  if (!project) {
    throw new ApiError(403, "You can only submit feedback for your own organization's projects.");
  }

  const ticket = await SupportTicket.create({
    client: user.clientId,
    project: project._id,
    submittedBy: user._id,
    type: payload.type,
    subject: payload.subject,
    message: payload.message,
  });

  if (project.manager) {
    await createNotification({
      recipient: project.manager,
      title: `Client ${ticket.type}: ${ticket.subject}`,
      message: `${user.name} submitted a ${ticket.type.toLowerCase()} on ${project.name}.`,
      type: "feedback",
      link: `/projects/${project._id}`,
      sendEmailCopy: true,
    });
  }

  await notifyRoles(["admin"], {
    title: `Client ${ticket.type} received`,
    message: `${user.name} posted "${ticket.subject}" on ${project.name}.`,
    type: "feedback",
    link: `/projects/${project._id}`,
  });

  await logActivity({
    actor: user._id,
    action: "CLIENT_TICKET_SUBMITTED",
    entityType: "SupportTicket",
    entityId: ticket._id,
    summary: `${user.name} submitted ${ticket.type} "${ticket.subject}"`,
  });

  return SupportTicket.findById(ticket._id).populate("project", "name");
}
