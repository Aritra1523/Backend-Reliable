import { Task } from "../models/Task.js";
import { Project } from "../models/Project.js";
import { Comment } from "../models/Comment.js";
import { ApiError } from "../utils/ApiError.js";
import { parsePagination, buildPaginationMeta, escapeRegex } from "../utils/pagination.js";
import { logActivity, createNotification } from "./activityService.js";

async function getPermittedProjectIds(user) {
  if (user.role === "admin") return null;
  const filter = user.role === "manager" ? { manager: user._id } : { developers: user._id };
  const projects = await Project.find(filter).select("_id").lean();
  return projects.map((p) => p._id);
}

export async function listTasks(query, user) {
  const { page, limit, skip } = parsePagination(query, { limit: 100, maxLimit: 100 });
  const filter = {};

  const permittedProjectIds = await getPermittedProjectIds(user);
  if (permittedProjectIds !== null) {
    filter.project = { $in: permittedProjectIds };
  }

  if (user.role === "developer") {
    filter.assignee = user._id;
  } else if (query.assignee) {
    filter.assignee = query.assignee;
  }

  if (query.projectId && query.projectId !== "All") {
    if (
      permittedProjectIds !== null &&
      !permittedProjectIds.some((id) => id.toString() === query.projectId)
    ) {
      throw new ApiError(403, "You do not have access to tasks for this project.");
    }
    filter.project = query.projectId;
  }

  if (query.status && query.status !== "All") filter.status = query.status;
  if (query.priority && query.priority !== "All") filter.priority = query.priority;
  if (query.search?.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const [tasks, totalItems] = await Promise.all([
    Task.find(filter)
      .populate("project", "name client")
      .populate("assignee", "name email designation")
      .sort({ dueDate: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Task.countDocuments(filter),
  ]);

  const taskIds = tasks.map((t) => t._id);
  const commentCounts = await Comment.aggregate([
    { $match: { task: { $in: taskIds } } },
    { $group: { _id: "$task", count: { $sum: 1 } } },
  ]);
  const countMap = new Map(commentCounts.map((c) => [c._id.toString(), c.count]));

  const enriched = tasks.map((t) => ({
    ...t,
    commentsCount: countMap.get(t._id.toString()) || 0,
  }));

  return { tasks: enriched, meta: buildPaginationMeta(totalItems, page, limit) };
}

export async function createTask(payload, actor) {
  const project = await Project.findById(payload.project);
  if (!project) throw new ApiError(404, "Associated project not found.");

  if (actor.role === "manager" && project.manager.toString() !== actor._id.toString()) {
    throw new ApiError(403, "Managers can only create tasks on their assigned projects.");
  }

  const task = await Task.create({
    ...payload,
    createdBy: actor._id,
    completedAt: payload.status === "Completed" ? new Date() : null,
  });

  if (task.assignee.toString() !== actor._id.toString()) {
    await createNotification({
      recipient: task.assignee,
      title: "New task assigned",
      message: `${actor.name} assigned "${task.title}" (${task.priority} priority).`,
      type: "task",
      link: "/tasks",
      sendEmailCopy: true,
    });
  }

  await logActivity({
    actor: actor._id,
    action: "TASK_CREATED",
    entityType: "Task",
    entityId: task._id,
    summary: `${actor.name} created task "${task.title}"`,
  });

  const populated = await Task.findById(task._id)
    .populate("project", "name")
    .populate("assignee", "name email")
    .lean();

  return { ...populated, commentsCount: 0 };
}

export async function updateTask(taskId, payload, actor) {
  const task = await Task.findById(taskId).populate("project", "manager developers name");
  if (!task) throw new ApiError(404, "Task not found.");

  if (actor.role === "manager" && task.project.manager.toString() !== actor._id.toString()) {
    throw new ApiError(403, "You can only edit tasks on your assigned projects.");
  }

  const prevAssignee = task.assignee.toString();
  Object.assign(task, payload);

  if (payload.status === "Completed" && !task.completedAt) task.completedAt = new Date();
  else if (payload.status && payload.status !== "Completed") task.completedAt = null;

  await task.save();

  if (
    payload.assignee &&
    payload.assignee.toString() !== prevAssignee &&
    payload.assignee.toString() !== actor._id.toString()
  ) {
    await createNotification({
      recipient: payload.assignee,
      title: "Task reassigned to you",
      message: `${actor.name} assigned "${task.title}" to you.`,
      type: "task",
      link: "/tasks",
    });
  }

  return Task.findById(task._id).populate("project", "name").populate("assignee", "name email");
}

export async function updateTaskStatus(taskId, status, actor) {
  const task = await Task.findById(taskId).populate("project", "manager name");
  if (!task) throw new ApiError(404, "Task not found.");

  if (actor.role === "developer" && task.assignee.toString() !== actor._id.toString()) {
    throw new ApiError(403, "Developers can only update status on their own assigned tasks.");
  }
  if (actor.role === "manager" && task.project.manager.toString() !== actor._id.toString()) {
    throw new ApiError(403, "Managers can only update tasks on their assigned projects.");
  }

  task.status = status;
  task.completedAt = status === "Completed" ? new Date() : null;
  await task.save();

  await logActivity({
    actor: actor._id,
    action: "TASK_STATUS_UPDATED",
    entityType: "Task",
    entityId: task._id,
    summary: `${actor.name} moved "${task.title}" to ${status}`,
  });

  return Task.findById(task._id).populate("project", "name").populate("assignee", "name email");
}

export async function deleteTask(taskId, actor) {
  const task = await Task.findById(taskId).populate("project", "manager");
  if (!task) throw new ApiError(404, "Task not found.");

  if (actor.role === "manager" && task.project.manager.toString() !== actor._id.toString()) {
    throw new ApiError(403, "Managers can only delete tasks on their assigned projects.");
  }

  await Promise.all([Comment.deleteMany({ task: taskId }), Task.findByIdAndDelete(taskId)]);
  return task;
}

export async function listTaskComments(taskId, user) {
  const task = await Task.findById(taskId).populate("project", "manager developers");
  if (!task) throw new ApiError(404, "Task not found.");

  if (user.role === "developer") {
    const allowed =
      task.assignee.toString() === user._id.toString() ||
      task.project.developers.some((d) => d.toString() === user._id.toString());
    if (!allowed) throw new ApiError(403, "You do not have access to this task's comments.");
  }

  return Comment.find({ task: taskId })
    .populate("author", "name role designation")
    .sort({ createdAt: 1 });
}

export async function addTaskComment(taskId, content, actor) {
  const task = await Task.findById(taskId).populate("project", "manager developers");
  if (!task) throw new ApiError(404, "Task not found.");

  if (actor.role === "developer") {
    const allowed =
      task.assignee.toString() === actor._id.toString() ||
      task.project.developers.some((d) => d.toString() === actor._id.toString());
    if (!allowed) throw new ApiError(403, "You do not have permission to comment on this task.");
  }

  const comment = await Comment.create({
    task: taskId,
    project: task.project._id,
    author: actor._id,
    content,
  });

  const targetRecipient =
    task.assignee.toString() !== actor._id.toString() ? task.assignee : task.project.manager;

  if (targetRecipient && targetRecipient.toString() !== actor._id.toString()) {
    await createNotification({
      recipient: targetRecipient,
      title: "New work update on task",
      message: `${actor.name} commented on "${task.title}".`,
      type: "task",
      link: "/tasks",
    });
  }

  return Comment.findById(comment._id).populate("author", "name role designation");
}
