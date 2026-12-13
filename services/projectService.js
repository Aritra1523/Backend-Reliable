import { Project } from "../models/Project.js";
import { Milestone } from "../models/Milestone.js";
import { Task } from "../models/Task.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { parsePagination, buildPaginationMeta, escapeRegex } from "../utils/pagination.js";
import { logActivity, createNotification } from "./activityService.js";

function assertProjectAccess(project, user, requireManage = false) {
  if (user.role === "admin") return;

  const isManager = project.manager?._id
    ? project.manager._id.toString() === user._id.toString()
    : project.manager?.toString() === user._id.toString();

  if (user.role === "manager" && isManager) return;

  if (!requireManage && user.role === "developer") {
    const isAssignedDev = project.developers.some((dev) =>
      (dev._id ? dev._id.toString() : dev.toString()) === user._id.toString()
    );
    if (isAssignedDev) return;
  }

  throw new ApiError(403, "You do not have permission to access or modify this project.");
}

async function syncProjectProgressFromMilestones(projectId) {
  const milestones = await Milestone.find({ project: projectId }).select("status");
  if (milestones.length === 0) return null;
  const completed = milestones.filter((m) => m.status === "Completed").length;
  const progress = Math.round((completed / milestones.length) * 100);
  await Project.findByIdAndUpdate(projectId, { progress });
  return progress;
}

export async function listProjects(query, user) {
  const { page, limit, skip } = parsePagination(query, { limit: 30, maxLimit: 100 });
  const filter = {};

  if (user.role === "manager") filter.manager = user._id;
  else if (user.role === "developer") filter.developers = user._id;

  if (query.status && query.status !== "All") filter.status = query.status;
  if (query.clientId) filter.client = query.clientId;
  if (query.search?.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [{ name: regex }, { projectType: regex }, { description: regex }];
  }

  const [projects, totalItems] = await Promise.all([
    Project.find(filter)
      .populate("client", "companyName name email")
      .populate("manager", "name email designation")
      .populate("developers", "name email designation")
      .sort({ deadline: 1 })
      .skip(skip)
      .limit(limit),
    Project.countDocuments(filter),
  ]);

  return { projects, meta: buildPaginationMeta(totalItems, page, limit) };
}

export async function getProjectById(projectId, user) {
  const project = await Project.findById(projectId)
    .populate("client", "companyName name email phone industry")
    .populate("manager", "name email designation")
    .populate("developers", "name email designation");

  if (!project) throw new ApiError(404, "Project not found.");
  assertProjectAccess(project, user, false);

  const [milestones, tasks] = await Promise.all([
    Milestone.find({ project: projectId }).sort({ order: 1, dueDate: 1 }),
    Task.find({ project: projectId }).populate("assignee", "name email").sort({ dueDate: 1 }),
  ]);

  return { ...project.toObject(), milestones, tasks };
}

export async function createProject(payload, actor) {
  const project = await Project.create(payload);

  await logActivity({
    actor: actor._id,
    action: "PROJECT_CREATED",
    entityType: "Project",
    entityId: project._id,
    summary: `${actor.name} created project "${project.name}"`,
  });

  await Promise.all(
    (project.developers || []).map((devId) =>
      createNotification({
        recipient: devId,
        title: "Assigned to new project",
        message: `You were added to project "${project.name}".`,
        type: "project",
        link: `/projects/${project._id}`,
      })
    )
  );

  return Project.findById(project._id)
    .populate("client", "companyName name")
    .populate("manager", "name email")
    .populate("developers", "name email");
}

export async function updateProject(projectId, payload, actor) {
  const project = await Project.findById(projectId);
  if (!project) throw new ApiError(404, "Project not found.");
  assertProjectAccess(project, actor, true);

  const prevStatus = project.status;
  Object.assign(project, payload);
  await project.save();

  if (payload.status && payload.status !== prevStatus) {
    const recipients = new Set([
      project.manager.toString(),
      ...project.developers.map((d) => d.toString()),
    ]);
    recipients.delete(actor._id.toString());

    await Promise.all(
      Array.from(recipients).map((recipient) =>
        createNotification({
          recipient,
          title: "Project status updated",
          message: `"${project.name}" moved from ${prevStatus} to ${project.status}.`,
          type: "project",
          link: `/projects/${project._id}`,
        })
      )
    );
  }

  await logActivity({
    actor: actor._id,
    action: "PROJECT_UPDATED",
    entityType: "Project",
    entityId: project._id,
    summary: `${actor.name} updated project "${project.name}" (${project.status})`,
  });

  return Project.findById(project._id)
    .populate("client", "companyName name")
    .populate("manager", "name email")
    .populate("developers", "name email");
}

export async function deleteProject(projectId, actor) {
  const project = await Project.findById(projectId);
  if (!project) throw new ApiError(404, "Project not found.");
  if (actor.role !== "admin") throw new ApiError(403, "Only administrators can delete projects.");

  await Promise.all([
    Milestone.deleteMany({ project: projectId }),
    Task.deleteMany({ project: projectId }),
    Project.findByIdAndDelete(projectId),
  ]);

  await logActivity({
    actor: actor._id,
    action: "PROJECT_DELETED",
    entityType: "Project",
    entityId: project._id,
    summary: `${actor.name} deleted project "${project.name}"`,
  });

  return project;
}

export async function createMilestone(projectId, payload, actor) {
  const project = await Project.findById(projectId);
  if (!project) throw new ApiError(404, "Project not found.");
  assertProjectAccess(project, actor, true);

  const milestone = await Milestone.create({
    ...payload,
    project: projectId,
    completedAt: payload.status === "Completed" ? new Date() : null,
  });

  const progress = await syncProjectProgressFromMilestones(projectId);
  await logActivity({
    actor: actor._id,
    action: "MILESTONE_CREATED",
    entityType: "Milestone",
    entityId: milestone._id,
    summary: `${actor.name} added milestone "${milestone.title}" to ${project.name}`,
  });

  return { milestone, progress };
}

export async function updateMilestone(projectId, milestoneId, payload, actor) {
  const project = await Project.findById(projectId);
  if (!project) throw new ApiError(404, "Project not found.");
  assertProjectAccess(project, actor, true);

  const milestone = await Milestone.findOne({ _id: milestoneId, project: projectId });
  if (!milestone) throw new ApiError(404, "Milestone not found.");

  const prevStatus = milestone.status;
  Object.assign(milestone, payload);
  if (payload.status === "Completed" && prevStatus !== "Completed") {
    milestone.completedAt = new Date();
  } else if (payload.status && payload.status !== "Completed") {
    milestone.completedAt = null;
  }

  await milestone.save();
  const progress = await syncProjectProgressFromMilestones(projectId);

  if (milestone.status === "Completed" && prevStatus !== "Completed") {
    if (milestone.clientVisible) {
      const clientUsers = await User.find({
        role: "client",
        clientId: project.client,
        status: "Active",
      }).select("_id");

      await Promise.all(
        clientUsers.map((cu) =>
          createNotification({
            recipient: cu._id,
            title: "Project milestone completed",
            message: `Milestone "${milestone.title}" on ${project.name} is now complete.`,
            type: "milestone",
            link: "/portal",
          })
        )
      );
    }

    await logActivity({
      actor: actor._id,
      action: "MILESTONE_COMPLETED",
      entityType: "Milestone",
      entityId: milestone._id,
      summary: `${actor.name} marked milestone "${milestone.title}" completed`,
    });
  }

  return { milestone, progress };
}

export async function deleteMilestone(projectId, milestoneId, actor) {
  const project = await Project.findById(projectId);
  if (!project) throw new ApiError(404, "Project not found.");
  assertProjectAccess(project, actor, true);

  const milestone = await Milestone.findOneAndDelete({ _id: milestoneId, project: projectId });
  if (!milestone) throw new ApiError(404, "Milestone not found.");

  const progress = await syncProjectProgressFromMilestones(projectId);
  return { milestone, progress };
}
