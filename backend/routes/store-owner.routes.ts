import { Router } from "express";
import { StoreOwnerController } from "../controllers/store-owner.controller";
import { authenticateToken, authorizeRoles } from "../middleware/auth.middleware";

const router = Router();

// Protect all store owner routes
router.use(authenticateToken as any);
router.use(authorizeRoles("store_owner") as any);

// Endpoints
router.get("/dashboard", StoreOwnerController.getStoreDashboard as any);

export default router;
