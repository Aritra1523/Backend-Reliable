import { z } from "zod";

const objectIdString = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid resource ID format");

export const createProjectSchema = z.object({
  name: z.string().trim().min(3, "Project name is required").max(150),
  client: objectIdString,
  description: z.string().trim().max(3000).optional().default(""),
  projectType: z.string().trim().min(2).max(100).default("Web Application"),
  startDate: z.string().min(1, "Start date is required"),
  deadline: z.string().min(1, "Deadline is required"),
  budget: z.coerce.number().min(0).default(0),
  manager: objectIdString,
  developers: z.array(objectIdString).optional().default([]),
  status: z.enum(["Planning", "In Progress", "On Hold", "Review", "Completed"]).default("Planning"),
  progress: z.coerce.number().min(0).max(100).optional().default(0),
});

export const updateProjectSchema = createProjectSchema.partial();

export const createMilestoneSchema = z.object({
  title: z.string().trim().min(2, "Milestone title is required").max(150),
  description: z.string().trim().max(1000).optional().default(""),
  dueDate: z.string().min(1, "Target due date is required"),
  status: z.enum(["Pending", "In Progress", "Completed"]).default("Pending"),
  order: z.coerce.number().int().min(0).optional().default(0),
  clientVisible: z.boolean().optional().default(true),
});

export const updateMilestoneSchema = createMilestoneSchema.partial();

export const createTaskSchema = z.object({
  title: z.string().trim().min(3, "Task title is required").max(200),
  description: z.string().trim().max(2500).optional().default(""),
  project: objectIdString,
  assignee: objectIdString,
  priority: z.enum(["Low", "Medium", "High", "Urgent"]).default("Medium"),
  status: z.enum(["To Do", "In Progress", "In Review", "Completed"]).default("To Do"),
  dueDate: z.string().min(1, "Due date is required"),
});

export const updateTaskSchema = createTaskSchema.partial();

export const updateTaskStatusSchema = z.object({
  status: z.enum(["To Do", "In Progress", "In Review", "Completed"]),
});

export const createCommentSchema = z.object({
  content: z.string().trim().min(1, "Comment cannot be empty").max(2000),
});

export const createEmployeeSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(100),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(8, "Initial password must be at least 8 characters").optional(),
  phone: z.string().trim().max(30).optional().default(""),
  designation: z.string().trim().min(2, "Designation is required").max(100),
  department: z.string().trim().min(2, "Department is required").max(80),
  role: z.enum(["admin", "manager", "developer"]).default("developer"),
  joiningDate: z.string().optional(),
  status: z.enum(["Active", "Inactive"]).default("Active"),
  profilePhoto: z.string().trim().optional().default(""),
});

export const updateEmployeeSchema = createEmployeeSchema.omit({ password: true }).partial();

export const createSupportTicketSchema = z.object({
  project: objectIdString,
  type: z.enum(["Feedback", "Support", "Change Request"]).default("Feedback"),
  subject: z.string().trim().min(3, "Subject is required").max(200),
  message: z.string().trim().min(5, "Message details are required").max(3000),
});
