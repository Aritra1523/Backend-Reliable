import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { User } from "../models/User.js";
import { Client } from "../models/Client.js";
import { Lead } from "../models/Lead.js";
import { Project } from "../models/Project.js";
import { Milestone } from "../models/Milestone.js";
import { Task } from "../models/Task.js";
import { Comment } from "../models/Comment.js";
import { Notification } from "../models/Notification.js";
import { Activity } from "../models/Activity.js";
import { SupportTicket } from "../models/SupportTicket.js";

const DEMO_PASSWORD = "Password@123";

function monthsAgo(m, day = 12) {
  const d = new Date();
  d.setMonth(d.getMonth() - m);
  d.setDate(day);
  return d;
}

function daysFromNow(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

async function seedDatabase() {
  await connectDatabase();

  console.log("Clearing existing collections...");
  await Promise.all([
    User.deleteMany({}),
    Client.deleteMany({}),
    Lead.deleteMany({}),
    Project.deleteMany({}),
    Milestone.deleteMany({}),
    Task.deleteMany({}),
    Comment.deleteMany({}),
    Notification.deleteMany({}),
    Activity.deleteMany({}),
    SupportTicket.deleteMany({}),
  ]);

  // 1. Seed 10 Fictional Employees (including Admin, Manager, Developer demo accounts)
  console.log("Seeding 10 employees...");
  const employeeSpecs = [
    { name: "Aarav Mehta", email: "admin@agencyflow.io", role: "admin", designation: "Founder & Managing Director", department: "Leadership", phone: "+1 (415) 555-0101", joiningDate: monthsAgo(30, 10) },
    { name: "Priya Nair", email: "manager@agencyflow.io", role: "manager", designation: "Senior Project Manager", department: "Delivery", phone: "+1 (415) 555-0102", joiningDate: monthsAgo(24, 5) },
    { name: "Liam Carter", email: "dev@agencyflow.io", role: "developer", designation: "Full-Stack Engineer", department: "Engineering", phone: "+1 (415) 555-0103", joiningDate: monthsAgo(18, 12) },
    { name: "Marcus Brooks", email: "marcus@agencyflow.io", role: "manager", designation: "Technical Account Manager", department: "Sales & CRM", phone: "+1 (415) 555-0104", joiningDate: monthsAgo(20, 3) },
    { name: "Rohan Kulkarni", email: "rohan@agencyflow.io", role: "developer", designation: "Frontend Engineer", department: "Engineering", phone: "+1 (415) 555-0105", joiningDate: monthsAgo(15, 19) },
    { name: "Elena Rostova", email: "elena@agencyflow.io", role: "developer", designation: "UI/UX Product Designer", department: "Design", phone: "+1 (415) 555-0106", joiningDate: monthsAgo(14, 1) },
    { name: "Noah Patel", email: "noah@agencyflow.io", role: "developer", designation: "Backend Node.js Engineer", department: "Engineering", phone: "+1 (415) 555-0107", joiningDate: monthsAgo(12, 8) },
    { name: "Chloe Tan", email: "chloe@agencyflow.io", role: "developer", designation: "QA Automation Engineer", department: "QA & DevOps", phone: "+1 (415) 555-0108", joiningDate: monthsAgo(11, 22) },
    { name: "Vikram Sen", email: "vikram@agencyflow.io", role: "developer", designation: "Cloud & DevOps Engineer", department: "QA & DevOps", phone: "+1 (415) 555-0109", joiningDate: monthsAgo(9, 14) },
    { name: "Sofia Alvarez", email: "sofia@agencyflow.io", role: "manager", designation: "Delivery Lead", department: "Delivery", phone: "+1 (415) 555-0110", joiningDate: monthsAgo(16, 4) },
  ];

  const employees = [];
  for (const spec of employeeSpecs) {
    employees.push(await User.create({ ...spec, password: DEMO_PASSWORD, status: "Active" }));
  }

  const [admin, manager1, dev1, manager2, dev2, dev3, dev4, dev5, dev6, manager3] = employees;

  // 2. Seed 10 Fictional Clients
  console.log("Seeding 10 clients...");
  const clients = await Client.insertMany([
    { name: "Rachel Bennett", companyName: "Northstar Logistics", email: "client@northstar.io", phone: "+1 (312) 555-0199", address: "400 N Michigan Ave, Chicago, IL", website: "https://northstar.example", industry: "Supply Chain & Logistics", status: "Active", notes: "Enterprise retainer client modernizing freight dispatch operations.", createdBy: admin._id },
    { name: "David Morales", companyName: "FinPeak Analytics", email: "dmorales@finpeak.example", phone: "+1 (212) 555-0144", address: "110 Wall St, New York, NY", website: "https://finpeak.example", industry: "FinTech", status: "Active", notes: "Weekly sprint demos every Thursday; SOC2 security audit priority.", createdBy: admin._id },
    { name: "Ananya Verma", companyName: "MedSync Health", email: "ananya@medsync.example", phone: "+1 (650) 555-0182", address: "280 Castro St, Mountain View, CA", website: "https://medsync.example", industry: "Healthcare Tech", status: "Active", notes: "Multi-clinic appointment and onboarding portal.", createdBy: manager1._id },
    { name: "Thomas Lindqvist", companyName: "Nordic Retail Group", email: "thomas@nordicretail.example", phone: "+1 (206) 555-0165", address: "1201 Third Ave, Seattle, WA", website: "https://nordicretail.example", industry: "E-Commerce", status: "Active", notes: "Headless commerce platform delivered in Q3; maintenance retainer active.", createdBy: manager1._id },
    { name: "Claire Dubois", companyName: "Veloce Mobility", email: "claire@veloce.example", phone: "+1 (512) 555-0133", address: "600 Congress Ave, Austin, TX", website: "https://veloce.example", industry: "EV & Mobility", status: "Active", notes: "Fleet telemetry and driver scheduling web platform.", createdBy: manager2._id },
    { name: "Kenji Takahashi", companyName: "Kumo Cloud Security", email: "kenji@kumocloud.example", phone: "+1 (408) 555-0174", address: "50 W San Fernando St, San Jose, CA", website: "https://kumocloud.example", industry: "Cybersecurity", status: "Active", notes: "Customer compliance dashboard and alert integrations.", createdBy: admin._id },
    { name: "Amara Okafor", companyName: "GreenGrid Energy", email: "amara@greengrid.example", phone: "+1 (303) 555-0158", address: "1700 Lincoln St, Denver, CO", website: "https://greengrid.example", industry: "CleanTech", status: "Pending", notes: "Contract signed for solar asset monitoring portal.", createdBy: manager2._id },
    { name: "Lucas Meyer", companyName: "BuildCraft Pro", email: "lucas@buildcraft.example", phone: "+1 (617) 555-0126", address: "100 Federal St, Boston, MA", website: "https://buildcraft.example", industry: "Construction SaaS", status: "Active", notes: "Field contractor bidding and invoice workflow app.", createdBy: manager3._id },
    { name: "Meera Krishnan", companyName: "EduBridge Global", email: "meera@edubridge.example", phone: "+1 (404) 555-0149", address: "191 Peachtree St, Atlanta, GA", website: "https://edubridge.example", industry: "EdTech", status: "Inactive", notes: "Completed cohort portal MVP; discussing phase 2 mobile app.", createdBy: manager3._id },
    { name: "Ethan Gallagher", companyName: "Apex Legal Tech", email: "ethan@apexlegal.example", phone: "+1 (202) 555-0188", address: "1401 K St NW, Washington, DC", website: "https://apexlegal.example", industry: "LegalTech", status: "Active", notes: "Document automation and client intake workspace.", createdBy: admin._id },
  ]);

  // Create Client Portal Demo User linked strictly to Northstar Logistics (clients[0])
  const clientUser = await User.create({
    name: "Rachel Bennett",
    email: "client@northstar.io",
    password: DEMO_PASSWORD,
    role: "client",
    designation: "VP of Operations",
    department: "Client",
    phone: "+1 (312) 555-0199",
    clientId: clients[0]._id,
    status: "Active",
  });

  // 3. Seed 15 Fictional Leads across all 6 pipeline stages
  console.log("Seeding 15 leads...");
  const leads = await Lead.insertMany([
    { name: "Sophia Chen", company: "CloudScale AI", email: "sophia@cloudscale.example", phone: "+1 (415) 555-0211", requiredService: "SaaS MVP Development", budget: 38000, message: "Multi-tenant usage analytics and Stripe billing portal.", source: "Website Enquiry", assignedTo: manager2._id, followUpDate: daysFromNow(2), status: "New" },
    { name: "Ryan Henderson", company: "SwiftCargo Freight", email: "ryan@swiftcargo.example", phone: "+1 (312) 555-0212", requiredService: "Custom Web App", budget: 26000, message: "Carrier onboarding and live customs document tracker.", source: "Website Enquiry", assignedTo: manager2._id, followUpDate: daysFromNow(3), status: "New" },
    { name: "Nadia Al-Mansoor", company: "Lumina BioLabs", email: "nadia@luminabio.example", phone: "+1 (617) 555-0213", requiredService: "Portal Modernization", budget: 44000, message: "Replacing legacy lab sample tracking portal with React + Node.", source: "Referral", assignedTo: manager1._id, followUpDate: daysFromNow(1), status: "New" },
    { name: "Karan Kapoor", company: "Veridian Commerce", email: "karan@veridian.example", phone: "+1 (512) 555-0214", requiredService: "E-Commerce Platform", budget: 24000, message: "B2B wholesale ordering portal with NetSuite inventory sync.", source: "LinkedIn", assignedTo: manager2._id, followUpDate: daysFromNow(2), status: "Contacted" },
    { name: "Jessica Park", company: "HarborPay Solutions", email: "jessica@harborpay.example", phone: "+1 (212) 555-0215", requiredService: "UI/UX Redesign", budget: 19500, message: "Merchant settlement dashboard redesign and component library.", source: "LinkedIn", assignedTo: manager1._id, followUpDate: daysFromNow(4), status: "Contacted" },
    { name: "Mateo Silva", company: "TerraFarm IoT", email: "mateo@terrafarm.example", phone: "+1 (515) 555-0216", requiredService: "Custom Web App", budget: 31000, message: "Real-time irrigation sensor monitoring dashboard for growers.", source: "Partner", assignedTo: manager3._id, followUpDate: daysFromNow(5), status: "Contacted" },
    { name: "Hannah Abbott", company: "BrightPath EdTech", email: "hannah@brightpath.example", phone: "+1 (617) 555-0217", requiredService: "SaaS MVP Development", budget: 42000, message: "Cohort learning platform with mentor scheduling and certificates.", source: "Referral", assignedTo: manager1._id, followUpDate: daysFromNow(3), status: "Qualified" },
    { name: "Owen Mitchell", company: "CivicPulse Data", email: "owen@civicpulse.example", phone: "+1 (202) 555-0218", requiredService: "Dedicated Engineering Team", budget: 55000, message: "2 full-stack engineers for 6-month public transit analytics build.", source: "Website Enquiry", assignedTo: admin._id, followUpDate: daysFromNow(2), status: "Qualified" },
    { name: "Priyanka Joshi", company: "ArtisanRoast Coffee", email: "priyanka@artisanroast.example", phone: "+1 (503) 555-0219", requiredService: "E-Commerce Platform", budget: 16500, message: "Subscription storefront with custom roast quiz and loyalty portal.", source: "Website Enquiry", assignedTo: manager2._id, followUpDate: daysFromNow(6), status: "Qualified" },
    { name: "Omar Farooq", company: "HarborView Real Estate", email: "omar@harborview.example", phone: "+1 (305) 555-0220", requiredService: "UI/UX Redesign", budget: 22000, message: "Investor reporting dashboard and deal pipeline viewer.", source: "Website Enquiry", assignedTo: manager2._id, followUpDate: daysFromNow(1), status: "Proposal Sent" },
    { name: "Isabella Rossi", company: "ModaSupply Chain", email: "isabella@modasupply.example", phone: "+1 (212) 555-0221", requiredService: "Custom Web App", budget: 37500, message: "Vendor factory audit tracking and garment QA workflow.", source: "Partner", assignedTo: manager3._id, followUpDate: daysFromNow(2), status: "Proposal Sent" },
    { name: "Rachel Bennett", company: "Northstar Logistics", email: "client@northstar.io", phone: "+1 (312) 555-0199", requiredService: "Portal Modernization", budget: 48500, message: "Fleet dispatch dashboard with milestone tracking.", source: "Referral", assignedTo: admin._id, followUpDate: monthsAgo(4, 15), status: "Converted", convertedClient: clients[0]._id, convertedAt: monthsAgo(4, 10) },
    { name: "David Morales", company: "FinPeak Analytics", email: "dmorales@finpeak.example", phone: "+1 (212) 555-0144", requiredService: "SaaS MVP Development", budget: 36000, message: "Investor risk analytics platform with quarterly reporting.", source: "LinkedIn", assignedTo: manager1._id, followUpDate: monthsAgo(3, 18), status: "Converted", convertedClient: clients[1]._id, convertedAt: monthsAgo(3, 12) },
    { name: "Ananya Verma", company: "MedSync Health", email: "ananya@medsync.example", phone: "+1 (650) 555-0182", requiredService: "Custom Web App", budget: 29000, message: "Clinic onboarding and patient scheduling suite.", source: "Website Enquiry", assignedTo: manager2._id, followUpDate: monthsAgo(2, 10), status: "Converted", convertedClient: clients[2]._id, convertedAt: monthsAgo(2, 5) },
    { name: "Daniel Park", company: "PulseFit Studios", email: "dpark@pulsefit.example", phone: "+1 (213) 555-0225", requiredService: "Mobile App", budget: 11000, message: "Class booking app; postponed due to internal budget freeze.", source: "Cold Outreach", assignedTo: manager2._id, followUpDate: monthsAgo(1, 5), status: "Lost" },
  ]);

  // 4. Seed 8 Fictional Projects distributed across the last 6 months (populates real revenue charts!)
  console.log("Seeding 8 projects and milestones...");
  const projects = await Project.insertMany([
    {
      name: "Northstar Fleet Dispatch Portal",
      client: clients[0]._id,
      description: "Full-stack dispatch platform with live shipment milestones, carrier document vaults, and automated billing exports.",
      projectType: "Web Application",
      startDate: monthsAgo(0, 2),
      deadline: daysFromNow(18),
      budget: 34000,
      manager: manager1._id,
      developers: [dev1._id, dev2._id, dev3._id],
      status: "In Progress",
      progress: 67,
      documents: [
        { name: "Northstar_Architecture_Spec_v2.pdf", url: "https://agencyflow.example/docs/northstar-spec.pdf", size: "1.4 MB", clientVisible: true, uploadedBy: manager1._id },
        { name: "Sprint_4_UAT_Release_Notes.pdf", url: "https://agencyflow.example/docs/sprint-4-notes.pdf", size: "620 KB", clientVisible: true, uploadedBy: dev1._id },
        { name: "Internal_Load_Test_Notes.pdf", url: "https://agencyflow.example/docs/internal-load.pdf", size: "410 KB", clientVisible: false, uploadedBy: dev5._id },
      ],
    },
    {
      name: "Northstar Carrier Billing API",
      client: clients[0]._id,
      description: "Automated freight invoice reconciliation microservice and ERP webhook bridge.",
      projectType: "API & Cloud Migration",
      startDate: monthsAgo(2, 14),
      deadline: daysFromNow(32),
      budget: 18500,
      manager: manager1._id,
      developers: [dev1._id, dev4._id],
      status: "Review",
      progress: 80,
      documents: [
        { name: "Webhook_Integration_Guide.pdf", url: "https://agencyflow.example/docs/webhook-guide.pdf", size: "890 KB", clientVisible: true, uploadedBy: dev4._id },
      ],
    },
    {
      name: "FinPeak Investor Risk Dashboard",
      client: clients[1]._id,
      description: "Interactive portfolio risk visualization, automated PDF quarterly reports, and SOC2 audit logging.",
      projectType: "SaaS Platform",
      startDate: monthsAgo(1, 8),
      deadline: daysFromNow(25),
      budget: 36000,
      manager: manager1._id,
      developers: [dev1._id, dev3._id, dev5._id],
      status: "Review",
      progress: 75,
    },
    {
      name: "MedSync Clinic Onboarding Suite",
      client: clients[2]._id,
      description: "Self-serve clinic registration, practitioner availability calendar, and patient reminder workflows.",
      projectType: "Web Application",
      startDate: monthsAgo(0, 5),
      deadline: daysFromNow(45),
      budget: 29000,
      manager: manager2._id,
      developers: [dev2._id, dev4._id],
      status: "In Progress",
      progress: 40,
    },
    {
      name: "Nordic Headless Storefront",
      client: clients[3]._id,
      description: "Next.js multi-currency headless storefront with real-time ERP inventory synchronization.",
      projectType: "E-Commerce",
      startDate: monthsAgo(5, 10),
      deadline: monthsAgo(1, 20),
      budget: 24000,
      manager: manager1._id,
      developers: [dev1._id, dev2._id],
      status: "Completed",
      progress: 100,
    },
    {
      name: "Veloce Fleet Telemetry Console",
      client: clients[4]._id,
      description: "Live EV battery health telemetry, route utilization analytics, and charger maintenance alerts.",
      projectType: "SaaS Platform",
      startDate: monthsAgo(3, 12),
      deadline: daysFromNow(14),
      budget: 31500,
      manager: manager3._id,
      developers: [dev4._id, dev6._id],
      status: "In Progress",
      progress: 60,
    },
    {
      name: "Kumo Compliance Audit Portal",
      client: clients[5]._id,
      description: "Automated cloud posture evidence collection and customer trust-center portal.",
      projectType: "SaaS Platform",
      startDate: monthsAgo(4, 9),
      deadline: monthsAgo(0, 28),
      budget: 28000,
      manager: manager3._id,
      developers: [dev4._id, dev5._id, dev6._id],
      status: "Completed",
      progress: 100,
    },
    {
      name: "BuildCraft Contractor Bidding App",
      client: clients[7]._id,
      description: "Subcontractor RFP distribution, side-by-side bid comparison, and milestone approvals.",
      projectType: "Web Application",
      startDate: monthsAgo(1, 18),
      deadline: daysFromNow(55),
      budget: 22500,
      manager: manager2._id,
      developers: [dev2._id, dev3._id],
      status: "Planning",
      progress: 25,
    },
  ]);

  // Seed Project Milestones
  const milestoneTemplates = [
    "Requirement Gathering",
    "UI/UX Design",
    "Frontend Development",
    "Backend Development",
    "Testing & QA",
    "Deployment",
  ];

  const allMilestones = [];
  for (const proj of projects) {
    milestoneTemplates.forEach((title, idx) => {
      let status = "Pending";
      if (proj.status === "Completed") status = "Completed";
      else if (proj.progress >= ((idx + 1) / milestoneTemplates.length) * 100) status = "Completed";
      else if (proj.progress >= (idx / milestoneTemplates.length) * 100) status = "In Progress";

      allMilestones.push({
        project: proj._id,
        title,
        dueDate: daysFromNow((idx - 2) * 10),
        status,
        order: idx + 1,
        clientVisible: true,
        completedAt: status === "Completed" ? monthsAgo(0, 5) : null,
      });
    });
  }
  await Milestone.insertMany(allMilestones);

  // 5. Seed 25 Fictional Tasks across projects & developers
  console.log("Seeding 25 tasks...");
  const taskSpecs = [
    { title: "Implement shipment milestone webhook handler", project: projects[0]._id, assignee: dev1._id, priority: "Urgent", status: "In Progress", dueDate: daysFromNow(3), description: "Verify HMAC signature and atomically persist shipment milestones." },
    { title: "Build carrier document download drawer", project: projects[0]._id, assignee: dev2._id, priority: "High", status: "In Review", dueDate: daysFromNow(2), description: "Allow clients to preview and download signed bills of lading." },
    { title: "Design dispatch map filter bar", project: projects[0]._id, assignee: dev3._id, priority: "Medium", status: "Completed", dueDate: daysFromNow(-4), description: "Responsive filter chips for carrier status and priority lanes." },
    { title: "Configure role-based route guards", project: projects[0]._id, assignee: dev1._id, priority: "High", status: "Completed", dueDate: daysFromNow(-6), description: "Enforce strict clientId scoping on portal API endpoints." },
    { title: "Add rate limiting to public tracking API", project: projects[0]._id, assignee: dev1._id, priority: "Medium", status: "To Do", dueDate: daysFromNow(6), description: "Throttle unauthenticated tracking lookups to 60 req/min." },
    { title: "Reconcile freight invoice line items", project: projects[1]._id, assignee: dev4._id, priority: "High", status: "In Review", dueDate: daysFromNow(4), description: "Validate fuel surcharge rounding rules against ERP schema." },
    { title: "Write webhook retry backoff queue", project: projects[1]._id, assignee: dev1._id, priority: "Medium", status: "In Progress", dueDate: daysFromNow(7), description: "Exponential retry up to 5 attempts with dead-letter alert." },
    { title: "Audit CSV export timezone formatting", project: projects[2]._id, assignee: dev1._id, priority: "Medium", status: "To Do", dueDate: daysFromNow(5), description: "Normalize quarterly investor export timestamps to UTC ISO-8601." },
    { title: "Build quarterly risk breakdown chart", project: projects[2]._id, assignee: dev3._id, priority: "High", status: "Completed", dueDate: daysFromNow(-2), description: "Interactive Recharts stacked bar chart with sector tooltips." },
    { title: "Run OWASP ZAP security scan on staging", project: projects[2]._id, assignee: dev5._id, priority: "Urgent", status: "In Progress", dueDate: daysFromNow(2), description: "Verify zero high/critical XSS or CSRF findings before UAT." },
    { title: "Finalize SOC2 audit log retention job", project: projects[2]._id, assignee: dev1._id, priority: "Low", status: "Completed", dueDate: daysFromNow(-5), description: "Archive immutable activity logs older than 90 days." },
    { title: "Implement multi-step clinic onboarding form", project: projects[3]._id, assignee: dev2._id, priority: "High", status: "In Progress", dueDate: daysFromNow(8), description: "React Hook Form + Zod step validation for clinic credentials." },
    { title: "Create practitioner availability API", project: projects[3]._id, assignee: dev4._id, priority: "High", status: "To Do", dueDate: daysFromNow(10), description: "Support recurring weekly slots and holiday blackout dates." },
    { title: "Set up automated appointment SMS template", project: projects[3]._id, assignee: dev4._id, priority: "Medium", status: "To Do", dueDate: daysFromNow(12), description: "Configurable 24-hour reminder template per clinic." },
    { title: "Optimize storefront image LCP score", project: projects[4]._id, assignee: dev2._id, priority: "Medium", status: "Completed", dueDate: daysFromNow(-20), description: "Switch hero banners to Next.js priority AVIF images." },
    { title: "Verify multi-currency Stripe checkout webhook", project: projects[4]._id, assignee: dev1._id, priority: "High", status: "Completed", dueDate: daysFromNow(-25), description: "Handle EUR, SEK, and USD settlement currencies accurately." },
    { title: "Ingest EV telemetry MQTT payloads", project: projects[5]._id, assignee: dev4._id, priority: "Urgent", status: "In Progress", dueDate: daysFromNow(4), description: "Batch insert battery state-of-charge telemetry every 30 seconds." },
    { title: "Configure Kubernetes autoscaling policy", project: projects[5]._id, assignee: dev6._id, priority: "High", status: "In Review", dueDate: daysFromNow(5), description: "HPA scaling triggers at 65% CPU utilization for ingestion pods." },
    { title: "Build charger offline alert banner", project: projects[5]._id, assignee: dev4._id, priority: "Medium", status: "To Do", dueDate: daysFromNow(9), description: "Trigger instant notification if depot charger heartbeat drops." },
    { title: "Export SOC2 evidence bundle as ZIP", project: projects[6]._id, assignee: dev4._id, priority: "High", status: "Completed", dueDate: daysFromNow(-12), description: "Stream signed compliance artifacts directly to auditors." },
    { title: "Automate nightly MongoDB snapshot backups", project: projects[6]._id, assignee: dev6._id, priority: "High", status: "Completed", dueDate: daysFromNow(-15), description: "Encrypted S3 snapshots with 30-day rolling retention." },
    { title: "Write end-to-end Playwright smoke suite", project: projects[6]._id, assignee: dev5._id, priority: "Medium", status: "Completed", dueDate: daysFromNow(-10), description: "Cover login, trust center share links, and evidence upload." },
    { title: "Design subcontractor bid comparison table", project: projects[7]._id, assignee: dev3._id, priority: "Medium", status: "In Progress", dueDate: daysFromNow(11), description: "Side-by-side pricing matrix highlighting lowest qualified bid." },
    { title: "Build RFP attachment upload modal", project: projects[7]._id, assignee: dev2._id, priority: "Low", status: "To Do", dueDate: daysFromNow(15), description: "Validate PDF/DWG file extensions and 15MB max size." },
    { title: "Draft API contract for bid approval workflow", project: projects[7]._id, assignee: dev2._id, priority: "Medium", status: "To Do", dueDate: daysFromNow(13), description: "OpenAPI spec for project owner sign-off endpoints." },
  ];

  const tasks = await Task.insertMany(
    taskSpecs.map((t) => ({
      ...t,
      createdBy: manager1._id,
      completedAt: t.status === "Completed" ? daysFromNow(-3) : null,
    }))
  );

  // 6. Seed Sample Comments, Notifications, Activities & Support Tickets
  await Comment.insertMany([
    { task: tasks[0]._id, project: projects[0]._id, author: manager1._id, content: "Please ensure replay-attack timestamp tolerance is set to 5 minutes." },
    { task: tasks[0]._id, project: projects[0]._id, author: dev1._id, content: "Implemented HMAC verification + 5-minute tolerance window; writing unit tests now." },
    { task: tasks[1]._id, project: projects[0]._id, author: dev2._id, content: "Ready for review—tested PDF downloads across Chrome and Safari." },
  ]);

  await Notification.insertMany([
    { recipient: admin._id, title: "New website enquiry received", message: "Sophia Chen (CloudScale AI) requested SaaS MVP Development ($38,000).", type: "lead", link: "/leads", isRead: false },
    { recipient: admin._id, title: "Project moved to Review", message: "FinPeak Investor Risk Dashboard is ready for UAT sign-off.", type: "project", link: `/projects/${projects[2]._id}`, isRead: false },
    { recipient: manager1._id, title: "Client Feedback received", message: "Rachel Bennett posted feedback on Northstar Fleet Dispatch Portal.", type: "feedback", link: `/projects/${projects[0]._id}`, isRead: false },
    { recipient: dev1._id, title: "Urgent task approaching deadline", message: "Implement shipment milestone webhook handler is due in 3 days.", type: "deadline", link: "/tasks", isRead: false },
    { recipient: clientUser._id, title: "Project milestone completed", message: "Milestone 'Backend Development' on Northstar Fleet Dispatch Portal is complete.", type: "milestone", link: "/portal", isRead: false },
  ]);

  await Activity.insertMany([
    { actor: admin._id, action: "LEAD_CONVERTED", entityType: "Lead", entityId: leads[11]._id, summary: "Aarav Mehta converted Northstar Logistics into an active client" },
    { actor: manager1._id, action: "PROJECT_UPDATED", entityType: "Project", entityId: projects[2]._id, summary: "Priya Nair moved FinPeak Investor Risk Dashboard to Review" },
    { actor: dev1._id, action: "TASK_STATUS_UPDATED", entityType: "Task", entityId: tasks[0]._id, summary: "Liam Carter started work on shipment milestone webhook handler" },
    { actor: clientUser._id, action: "CLIENT_TICKET_SUBMITTED", entityType: "SupportTicket", entityId: projects[0]._id, summary: "Rachel Bennett approved the dispatch filter UI prototype" },
  ]);

  await SupportTicket.insertMany([
    {
      client: clients[0]._id,
      project: projects[0]._id,
      submittedBy: clientUser._id,
      type: "Feedback",
      subject: "Approved new dispatch filter UI",
      message: "Our Chicago operations team reviewed the updated lane filter layout and approved it for production.",
      status: "Completed",
    },
    {
      client: clients[0]._id,
      project: projects[1]._id,
      submittedBy: clientUser._id,
      type: "Support",
      subject: "Confirm webhook staging credentials",
      message: "Could you share the staging webhook signing secret so our ERP team can run end-to-end tests?",
      status: "In Progress",
    },
  ]);

  console.log("\n✅ AgencyFlow demo database seeded successfully!");
  console.log("   - 10 Employees + 1 Client Portal User");
  console.log("   - 10 Clients | 15 Leads | 8 Projects | 48 Milestones | 25 Tasks");
  console.log("\nDemo Login Credentials (Password for all: Password@123):");
  console.log("   Admin:     admin@agencyflow.io");
  console.log("   Manager:   manager@agencyflow.io");
  console.log("   Developer: dev@agencyflow.io");
  console.log("   Client:    client@northstar.io\n");

  await mongoose.connection.close();
}

seedDatabase().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
