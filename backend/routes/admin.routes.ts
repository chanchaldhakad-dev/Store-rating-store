import { Router } from "express";
import { AdminController } from "../controllers/admin.controller";
import { authenticateToken, authorizeRoles } from "../middleware/auth.middleware";
import { validateSignupBody, validateStoreBody } from "../validators/input.validator";

const router = Router();

// Protect all admin routes
router.use(authenticateToken as any);
router.use(authorizeRoles("admin") as any);

// Endpoints
router.get("/stats", AdminController.getDashboardStats as any);
router.post("/stores", validateStoreBody as any, AdminController.addStore as any);
router.post("/users", validateSignupBody as any, AdminController.addUser as any);
router.get("/stores", AdminController.listStores as any);
router.get("/users", AdminController.listUsers as any);
router.get("/users/:userId", AdminController.getUserDetail as any);

export default router;
