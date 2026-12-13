import { Lead } from "../models/Lead.js";
import { Client } from "../models/Client.js";
import { Project } from "../models/Project.js";
import { Milestone } from "../models/Milestone.js";
import { ApiError } from "../utils/ApiError.js";
import { parsePagination, buildPaginationMeta, escapeRegex } from "../utils/pagination.js";
import { logActivity, createNotification, notifyRoles } from "./activityService.js";

export async function listLeads(query) {
  const { page, limit, skip } = parsePagination(query, { limit: 50, maxLimit: 100 });
  const filter = {};

  if (query.status && query.status !== "All") filter.status = query.status;
  if (query.source && query.source !== "All") filter.source = query.source;
  if (query.assignedTo) filter.assignedTo = query.assignedTo;
  if (query.search?.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [
      { name: regex },
      { company: regex },
      { email: regex },
      { requiredService: regex },
    ];
  }

  const [leads, totalItems] = await Promise.all([
    Lead.find(filter)
      .populate("assignedTo", "name email role")
      .populate("notes.author", "name role")
      .populate("convertedClient", "companyName status")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Lead.countDocuments(filter),
  ]);

  return { leads, meta: buildPaginationMeta(totalItems, page, limit) };
}

export async function getLeadById(leadId) {
  const lead = await Lead.findById(leadId)
    .populate("assignedTo", "name email role")
    .populate("notes.author", "name role")
    .populate("convertedClient", "companyName email");
  if (!lead) throw new ApiError(404, "Lead not found.");
  return lead;
}

export async function createPublicEnquiry(payload) {
  const lead = await Lead.create({
    ...payload,
    source: "Website Enquiry",
    status: "New",
    followUpDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  await logActivity({
    action: "LEAD_CAPTURED",
    entityType: "Lead",
    entityId: lead._id,
    summary: `New website enquiry from ${lead.name} (${lead.company})`,
  });

  await notifyRoles(["admin", "manager"], {
    title: "New website enquiry received",
    message: `${lead.name} (${lead.company}) requested ${lead.requiredService} ($${lead.budget}).`,
    type: "lead",
    link: "/leads",
    sendEmailCopy: true,
  });

  return lead;
}

export async function createLead(payload, actor) {
  const lead = await Lead.create(payload);
  await logActivity({
    actor: actor._id,
    action: "LEAD_CREATED",
    entityType: "Lead",
    entityId: lead._id,
    summary: `${actor.name} added lead ${lead.name} (${lead.company})`,
  });

  if (lead.assignedTo && lead.assignedTo.toString() !== actor._id.toString()) {
    await createNotification({
      recipient: lead.assignedTo,
      title: "New lead assigned to you",
      message: `${actor.name} assigned ${lead.name} (${lead.company}) to you.`,
      type: "lead",
      link: "/leads",
      sendEmailCopy: true,
    });
  }

  return Lead.findById(lead._id)
    .populate("assignedTo", "name email role")
    .populate("notes.author", "name role");
}

export async function updateLead(leadId, payload, actor) {
  const existing = await Lead.findById(leadId);
  if (!existing) throw new ApiError(404, "Lead not found.");

  const prevAssignee = existing.assignedTo?.toString();
  Object.assign(existing, payload);
  await existing.save();

  if (
    payload.assignedTo &&
    payload.assignedTo.toString() !== prevAssignee &&
    payload.assignedTo.toString() !== actor._id.toString()
  ) {
    await createNotification({
      recipient: payload.assignedTo,
      title: "Lead assigned to you",
      message: `${actor.name} assigned ${existing.name} (${existing.company}) to you.`,
      type: "lead",
      link: "/leads",
    });
  }

  await logActivity({
    actor: actor._id,
    action: "LEAD_UPDATED",
    entityType: "Lead",
    entityId: existing._id,
    summary: `${actor.name} updated lead ${existing.company} (stage: ${existing.status})`,
  });

  return Lead.findById(existing._id)
    .populate("assignedTo", "name email role")
    .populate("notes.author", "name role");
}

export async function addLeadNote(leadId, text, actor) {
  const lead = await Lead.findById(leadId);
  if (!lead) throw new ApiError(404, "Lead not found.");

  lead.notes.push({ text, author: actor._id });
  await lead.save();

  return Lead.findById(leadId)
    .populate("assignedTo", "name email role")
    .populate("notes.author", "name role");
}

export async function deleteLead(leadId, actor) {
  const lead = await Lead.findByIdAndDelete(leadId);
  if (!lead) throw new ApiError(404, "Lead not found.");

  await logActivity({
    actor: actor._id,
    action: "LEAD_DELETED",
    entityType: "Lead",
    entityId: lead._id,
    summary: `${actor.name} deleted lead ${lead.name} (${lead.company})`,
  });
  return lead;
}

export async function convertLeadToClient(leadId, options, actor) {
  const lead = await Lead.findById(leadId);
  if (!lead) throw new ApiError(404, "Lead not found.");

  if (lead.status === "Converted" && lead.convertedClient) {
    throw new ApiError(409, "This lead has already been converted into a client.");
  }

  let client = await Client.findOne({ email: lead.email.toLowerCase() });
  let createdNewClient = false;

  if (!client) {
    client = await Client.create({
      name: lead.name,
      companyName: lead.company,
      email: lead.email,
      phone: lead.phone,
      industry: options.industry || "Software & Technology",
      status: "Active",
      notes: lead.message || `Converted from ${lead.source} lead.`,
      convertedFromLead: lead._id,
      createdBy: actor._id,
    });
    createdNewClient = true;
  }

  let project = null;
  if (options.createProject) {
    const startDate = new Date();
    const defaultDeadline = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
    project = await Project.create({
      name: options.projectName?.trim() || `${lead.company} — ${lead.requiredService}`,
      client: client._id,
      description: lead.message || `Initial project created from converted lead (${lead.requiredService}).`,
      projectType: options.projectType || "Web Application",
      startDate,
      deadline: options.deadline ? new Date(options.deadline) : defaultDeadline,
      budget: lead.budget || 0,
      manager: options.managerId || lead.assignedTo || actor._id,
      status: "Planning",
      progress: 0,
    });

    await Milestone.create({
      project: project._id,
      title: "Requirement Gathering & Architecture",
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      status: "Pending",
      order: 1,
      clientVisible: true,
    });
  }

  lead.status = "Converted";
  lead.convertedClient = client._id;
  lead.convertedAt = new Date();
  await lead.save();

  await logActivity({
    actor: actor._id,
    action: "LEAD_CONVERTED",
    entityType: "Lead",
    entityId: lead._id,
    summary: `${actor.name} converted lead ${lead.company} into client${project ? ` & project "${project.name}"` : ""}`,
  });

  const populatedLead = await Lead.findById(lead._id)
    .populate("assignedTo", "name email role")
    .populate("convertedClient", "companyName status");

  return { lead: populatedLead, client, createdNewClient, project };
}
