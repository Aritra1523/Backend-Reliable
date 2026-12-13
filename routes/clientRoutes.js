import { Router } from "express";
import * as clientController from "../controllers/clientController.js";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { createClientSchema, updateClientSchema } from "../validators/crmValidator.js";

const router = Router();

router.use(authenticate, authorizeRoles("admin", "manager"));

router.get("/", clientController.listClients);
router.post("/", validate(createClientSchema), clientController.createClient);
router.get("/:id", clientController.getClient);
router.patch("/:id", validate(updateClientSchema), clientController.updateClient);
router.delete("/:id", authorizeRoles("admin"), clientController.deleteClient);

export default router;
