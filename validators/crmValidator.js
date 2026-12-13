import { z } from "zod";

const objectIdString = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid resource ID format");

export const LEAD_STAGES = ["New", "Contacted", "Qualified", "Proposal Sent", "Converted", "Lost"];
export const LEAD_SOURCES = ["Website Enquiry", "LinkedIn", "Referral", "Cold Outreach", "Partner"];

export const publicEnquirySchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(100),
  company: z.string().trim().min(2, "Company name is required").max(120),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  phone: z.string().trim().min(7, "Valid phone number is required").max(30),
  requiredService: z.string().trim().min(2, "Required service is required").max(120),
  budget: z.coerce.number().min(0, "Budget must be 0 or greater").default(0),
  message: z.string().trim().min(10, "Please describe your project (min 10 chars)").max(2000),
});

export const createLeadSchema = z.object({
  name: z.string().trim().min(2, "Lead name is required").max(100),
  company: z.string().trim().min(2, "Company name is required").max(120),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  phone: z.string().trim().min(7, "Phone number is required").max(30),
  requiredService: z.string().trim().min(2, "Required service is required").max(120),
  budget: z.coerce.number().min(0).default(0),
  message: z.string().trim().max(2000).optional().default(""),
  source: z.enum(LEAD_SOURCES).default("Website Enquiry"),
  assignedTo: z.union([objectIdString, z.literal(""), z.null()]).optional().transform((v) => (v === "" ? null : v)),
  followUpDate: z.string().optional().nullable().transform((v) => (v === "" ? null : v)),
  status: z.enum(LEAD_STAGES).default("New"),
});

export const updateLeadSchema = createLeadSchema.partial();

export const addLeadNoteSchema = z.object({
  text: z.string().trim().min(2, "Note cannot be empty").max(1500),
});

export const convertLeadSchema = z.object({
  industry: z.string().trim().min(2).max(100).default("Software & Technology"),
  createProject: z.boolean().default(false),
  projectName: z.string().trim().max(150).optional(),
  projectType: z.string().trim().max(100).optional().default("Web Application"),
  deadline: z.string().optional(),
  managerId: objectIdString.optional(),
});

export const createClientSchema = z.object({
  name: z.string().trim().min(2, "Primary contact name is required").max(100),
  companyName: z.string().trim().min(2, "Company name is required").max(120),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  phone: z.string().trim().min(7, "Phone number is required").max(30),
  address: z.string().trim().max(250).optional().default(""),
  website: z.string().trim().max(200).optional().default(""),
  industry: z.string().trim().min(2, "Industry is required").max(100).default("Software & Technology"),
  status: z.enum(["Active", "Pending", "Inactive"]).default("Active"),
  notes: z.string().trim().max(2000).optional().default(""),
});

export const updateClientSchema = createClientSchema.partial();
