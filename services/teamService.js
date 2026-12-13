import { User } from "../models/User.js";
import { Project } from "../models/Project.js";
import { Task } from "../models/Task.js";
import { ApiError } from "../utils/ApiError.js";
import { escapeRegex } from "../utils/pagination.js";
import { logActivity } from "./activityService.js";

export async function listTeamMembers(query = {}) {
  const filter = { role: { $in: ["admin", "manager", "developer"] } };

  if (query.department && query.department !== "All") filter.department = query.department;
  if (query.role && query.role !== "All") filter.role = query.role;
  if (query.status && query.status !== "All") filter.status = query.status;
  if (query.search?.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [{ name: regex }, { email: regex }, { designation: regex }];
  }

  const members = await User.find(filter).sort({ createdAt: -1 }).lean();

  const [activeProjects, tasks] = await Promise.all([
    Project.find({ status: { $ne: "Completed" } }).select("manager developers").lean(),
    Task.find().select("assignee status").lean(),
  ]);

  return members.map((member) => {
    const idStr = member._id.toString();
    const assignedProjects = activeProjects.filter(
      (p) =>
        p.manager?.toString() === idStr ||
        (p.developers || []).some((d) => d.toString() === idStr)
    ).length;

    const memberTasks = tasks.filter((t) => t.assignee?.toString() === idStr);
    const openTasks = memberTasks.filter((t) => t.status !== "Completed").length;
    const completedTasks = memberTasks.filter((t) => t.status === "Completed").length;

    return {
      ...member,
      workload: { assignedProjects, openTasks, completedTasks, totalTasks: memberTasks.length },
    };
  });
}

export async function createTeamMember(payload, actor) {
  const user = await User.create({
    ...payload,
    password: payload.password || "Password@123",
    joiningDate: payload.joiningDate ? new Date(payload.joiningDate) : new Date(),
  });

  await logActivity({
    actor: actor._id,
    action: "EMPLOYEE_CREATED",
    entityType: "User",
    entityId: user._id,
    summary: `${actor.name} added team member ${user.name} (${user.role})`,
  });

  return user;
}

export async function updateTeamMember(memberId, payload, actor) {
  if (memberId === actor._id.toString() && payload.status === "Inactive") {
    throw new ApiError(400, "You cannot deactivate your own administrator account.");
  }

  const user = await User.findByIdAndUpdate(memberId, payload, { new: true, runValidators: true });
  if (!user || user.role === "client") throw new ApiError(404, "Team member not found.");

  await logActivity({
    actor: actor._id,
    action: "EMPLOYEE_UPDATED",
    entityType: "User",
    entityId: user._id,
    summary: `${actor.name} updated team member ${user.name}`,
  });

  return user;
}

export async function toggleTeamMemberStatus(memberId, actor) {
  if (memberId === actor._id.toString()) {
    throw new ApiError(400, "You cannot deactivate your own administrator account.");
  }

  const user = await User.findById(memberId);
  if (!user || user.role === "client") throw new ApiError(404, "Team member not found.");

  user.status = user.status === "Active" ? "Inactive" : "Active";
  await user.save();

  await logActivity({
    actor: actor._id,
    action: "EMPLOYEE_STATUS_TOGGLED",
    entityType: "User",
    entityId: user._id,
    summary: `${actor.name} set ${user.name}'s account to ${user.status}`,
  });

  return user;
}
