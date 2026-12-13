import { Router } from "express";
import * as portalController from "../controllers/portalController.js";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { createSupportTicketSchema } from "../validators/deliveryValidator.js";

const router = Router();

router.use(authenticate, authorizeRoles("client"));

router.get("/overview", portalController.getPortalOverview);
router.post("/tickets", validate(createSupportTicketSchema), portalController.createTicket);

export default router;
