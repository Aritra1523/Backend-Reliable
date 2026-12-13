import { Client } from "../models/Client.js";
import { Project } from "../models/Project.js";
import { ApiError } from "../utils/ApiError.js";
import { parsePagination, buildPaginationMeta, escapeRegex } from "../utils/pagination.js";
import { logActivity } from "./activityService.js";

export async function listClients(query) {
  const { page, limit, skip } = parsePagination(query, { limit: 10, maxLimit: 100 });
  const filter = {};

  if (query.status && query.status !== "All") filter.status = query.status;
  if (query.search?.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [
      { companyName: regex },
      { name: regex },
      { email: regex },
      { industry: regex },
    ];
  }

  const [clients, totalItems] = await Promise.all([
    Client.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Client.countDocuments(filter),
  ]);

  const clientIds = clients.map((c) => c._id);
  const projectStats = await Project.aggregate([
    { $match: { client: { $in: clientIds } } },
    {
      $group: {
        _id: "$client",
        totalSpent: { $sum: "$budget" },
        totalProjects: { $sum: 1 },
        activeProjects: { $sum: { $cond: [{ $ne: ["$status", "Completed"] }, 1, 0] } },
      },
    },
  ]);

  const statsMap = new Map(projectStats.map((s) => [s._id.toString(), s]));
  const enrichedClients = clients.map((client) => {
    const stat = statsMap.get(client._id.toString());
    return {
      ...client,
      totalSpent: stat?.totalSpent || 0,
      totalProjects: stat?.totalProjects || 0,
      activeProjects: stat?.activeProjects || 0,
    };
  });

  return { clients: enrichedClients, meta: buildPaginationMeta(totalItems, page, limit) };
}

export async function getClientById(clientId) {
  const client = await Client.findById(clientId).lean();
  if (!client) throw new ApiError(404, "Client not found.");

  const projects = await Project.find({ client: clientId })
    .populate("manager", "name email")
    .populate("developers", "name email")
    .sort({ createdAt: -1 })
    .lean();

  const totalSpent = projects.reduce((sum, p) => sum + (p.budget || 0), 0);
  const activeProjects = projects.filter((p) => p.status !== "Completed").length;

  return { ...client, totalSpent, activeProjects, projects };
}

export async function createClient(payload, actor) {
  const client = await Client.create({ ...payload, createdBy: actor._id });
  await logActivity({
    actor: actor._id,
    action: "CLIENT_CREATED",
    entityType: "Client",
    entityId: client._id,
    summary: `${actor.name} created client ${client.companyName}`,
  });
  return client;
}

export async function updateClient(clientId, payload, actor) {
  const client = await Client.findByIdAndUpdate(clientId, payload, { new: true, runValidators: true });
  if (!client) throw new ApiError(404, "Client not found.");

  await logActivity({
    actor: actor._id,
    action: "CLIENT_UPDATED",
    entityType: "Client",
    entityId: client._id,
    summary: `${actor.name} updated client ${client.companyName}`,
  });
  return client;
}

export async function deleteClient(clientId, actor) {
  const linkedProjects = await Project.countDocuments({ client: clientId });
  if (linkedProjects > 0) {
    throw new ApiError(400, "Cannot delete a client with linked projects. Set status to Inactive or remove projects first.");
  }

  const client = await Client.findByIdAndDelete(clientId);
  if (!client) throw new ApiError(404, "Client not found.");

  await logActivity({
    actor: actor._id,
    action: "CLIENT_DELETED",
    entityType: "Client",
    entityId: client._id,
    summary: `${actor.name} deleted client ${client.companyName}`,
  });
  return client;
}
