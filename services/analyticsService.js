import { Client } from "../models/Client.js";
import { Lead } from "../models/Lead.js";
import { Project } from "../models/Project.js";
import { Task } from "../models/Task.js";
import { User } from "../models/User.js";
import { Activity } from "../models/Activity.js";
import { listTeamMembers } from "./teamService.js";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function getLastNMonthsBuckets(monthsCount = 6) {
  const buckets = [];
  const now = new Date();
  for (let i = monthsCount - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      year: d.getFullYear(),
      monthIndex: d.getMonth(),
      key: `${d.getFullYear()}-${d.getMonth() + 1}`,
      month: MONTH_LABELS[d.getMonth()],
      revenue: 0,
      projects: 0,
    });
  }
  return buckets;
}

export async function getDashboardOverview(user) {
  const isDev = user.role === "developer";
  const projectScope = isDev ? { developers: user._id } : {};
  const taskScope = isDev ? { assignee: user._id } : {};

  const [
    totalClients,
    totalLeads,
    convertedLeads,
    activeProjects,
    completedProjects,
    pendingTasks,
    totalTeam,
    allProjects,
    leadsByStageRaw,
    recentLeads,
    upcomingDeadlines,
    recentActivities,
    pendingTasksList,
  ] = await Promise.all([
    Client.countDocuments(),
    Lead.countDocuments(),
    Lead.countDocuments({ status: "Converted" }),
    Project.countDocuments({ ...projectScope, status: { $ne: "Completed" } }),
    Project.countDocuments({ ...projectScope, status: "Completed" }),
    Task.countDocuments({ ...taskScope, status: { $ne: "Completed" } }),
    User.countDocuments({ role: { $in: ["admin", "manager", "developer"] }, status: "Active" }),
    Project.find(projectScope).select("budget status startDate createdAt").lean(),
    Lead.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Lead.find().sort({ createdAt: -1 }).limit(5).populate("assignedTo", "name").lean(),
    Project.find({ ...projectScope, status: { $ne: "Completed" } })
      .sort({ deadline: 1 })
      .limit(5)
      .populate("client", "companyName")
      .lean(),
    Activity.find().sort({ createdAt: -1 }).limit(8).populate("actor", "name role").lean(),
    Task.find({ ...taskScope, status: { $ne: "Completed" } })
      .sort({ dueDate: 1 })
      .limit(5)
      .populate("assignee", "name")
      .populate("project", "name")
      .lean(),
  ]);

  const buckets = getLastNMonthsBuckets(6);
  const bucketMap = new Map(buckets.map((b) => [b.key, b]));

  for (const proj of allProjects) {
    const refDate = new Date(proj.startDate || proj.createdAt);
    const key = `${refDate.getFullYear()}-${refDate.getMonth() + 1}`;
    const bucket = bucketMap.get(key);
    if (bucket) {
      bucket.revenue += Number(proj.budget || 0);
      bucket.projects += 1;
    }
  }

  const statusMap = {};
  for (const proj of allProjects) {
    statusMap[proj.status] = (statusMap[proj.status] || 0) + 1;
  }
  const projectStatusDistribution = Object.entries(statusMap).map(([status, count]) => ({
    status,
    count,
  }));

  const stageLookup = new Map(leadsByStageRaw.map((s) => [s._id, s.count]));
  const orderedStages = ["New", "Contacted", "Qualified", "Proposal Sent", "Converted"];
  const leadFunnel = orderedStages.map((stage) => ({
    stage: stage === "Proposal Sent" ? "Proposal" : stage,
    count: stageLookup.get(stage) || 0,
  }));

  const currentMonthRevenue = buckets[buckets.length - 1]?.revenue || 0;
  const conversionRate = totalLeads ? Math.round((convertedLeads / totalLeads) * 100) : 0;

  return {
    kpis: {
      totalClients,
      totalLeads,
      activeProjects,
      completedProjects,
      pendingTasks,
      totalTeam,
      monthlyRevenue: currentMonthRevenue,
      conversionRate,
    },
    charts: {
      monthlyRevenue: buckets.map(({ month, revenue, projects }) => ({ month, revenue, projects })),
      projectStatusDistribution,
      leadFunnel,
    },
    lists: {
      recentLeads,
      upcomingDeadlines,
      recentActivities,
      pendingTasks: pendingTasksList,
    },
  };
}

export async function getReportsData(query) {
  const months = Math.min(12, Math.max(1, parseInt(query.months, 10) || 6));
  const sinceDate = new Date();
  sinceDate.setMonth(sinceDate.getMonth() - months);

  const [projects, leads, clients, tasks, teamWorkload] = await Promise.all([
    Project.find({ startDate: { $gte: sinceDate } })
      .populate("client", "companyName")
      .populate("manager", "name")
      .sort({ startDate: -1 })
      .lean(),
    Lead.find({ createdAt: { $gte: sinceDate } })
      .populate("assignedTo", "name")
      .sort({ createdAt: -1 })
      .lean(),
    Client.find().sort({ createdAt: -1 }).lean(),
    Task.find({ createdAt: { $gte: sinceDate } }).lean(),
    listTeamMembers({}),
  ]);

  const buckets = getLastNMonthsBuckets(months);
  const bucketMap = new Map(buckets.map((b) => [b.key, b]));

  for (const proj of projects) {
    const refDate = new Date(proj.startDate || proj.createdAt);
    const key = `${refDate.getFullYear()}-${refDate.getMonth() + 1}`;
    const bucket = bucketMap.get(key);
    if (bucket) {
      bucket.revenue += Number(proj.budget || 0);
      bucket.projects += 1;
    }
  }

  const totalRevenue = buckets.reduce((sum, b) => sum + b.revenue, 0);
  const completedTasks = tasks.filter((t) => t.status === "Completed").length;
  const taskCompletionRate = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const convertedLeads = leads.filter((l) => l.status === "Converted").length;
  const leadConversionRate = leads.length ? Math.round((convertedLeads / leads.length) * 100) : 0;

  const sourceCounts = {};
  const stageCounts = {};
  for (const lead of leads) {
    sourceCounts[lead.source] = (sourceCounts[lead.source] || 0) + 1;
    stageCounts[lead.status] = (stageCounts[lead.status] || 0) + 1;
  }

  const leadFunnel = ["New", "Contacted", "Qualified", "Proposal Sent", "Converted"].map((stage) => ({
    stage: stage === "Proposal Sent" ? "Proposal" : stage,
    count: stageCounts[stage] || 0,
  }));

  return {
    summary: {
      totalRevenue,
      leadConversionRate,
      taskCompletionRate,
      activeClients: clients.filter((c) => c.status === "Active").length,
      totalClients: clients.length,
      totalProjects: projects.length,
      completedTasks,
      totalTasks: tasks.length,
    },
    charts: {
      monthlyRevenue: buckets.map(({ month, revenue, projects: count }) => ({ month, revenue, projects: count })),
      leadFunnel,
      leadSources: Object.entries(sourceCounts).map(([source, count]) => ({ source, count })),
    },
    tables: {
      projects,
      leads,
      clients,
      teamWorkload: teamWorkload.map((m) => ({
        _id: m._id,
        name: m.name,
        department: m.department,
        role: m.role,
        activeProjects: m.workload.assignedProjects,
        assignedTasks: m.workload.totalTasks,
        doneTasks: m.workload.completedTasks,
      })),
    },
  };
}
