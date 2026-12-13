import { Router } from "express";
import * as leadController from "../controllers/leadController.js";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { publicEnquiryLimiter } from "../middleware/rateLimitMiddleware.js";
import {
  publicEnquirySchema,
  createLeadSchema,
  updateLeadSchema,
  addLeadNoteSchema,
  convertLeadSchema,
} from "../validators/crmValidator.js";

const router = Router();

// Public landing page enquiry capture
router.post("/public", publicEnquiryLimiter, validate(publicEnquirySchema), leadController.submitPublicEnquiry);

// Protected CRM routes
router.use(authenticate, authorizeRoles("admin", "manager"));

router.get("/", leadController.listLeads);
router.post("/", validate(createLeadSchema), leadController.createLead);
router.get("/:id", leadController.getLead);
router.patch("/:id", validate(updateLeadSchema), leadController.updateLead);
router.delete("/:id", authorizeRoles("admin"), leadController.deleteLead);
router.post("/:id/notes", validate(addLeadNoteSchema), leadController.addNote);
router.post("/:id/convert", validate(convertLeadSchema), leadController.convertLead);

export default router;
