import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { authenticateToken, authorizeRoles } from "../middleware/auth.middleware";

const router = Router();

// Protect all user routes
router.use(authenticateToken as any);
router.use(authorizeRoles("user") as any);

// Endpoints
router.get("/stores", UserController.listStoresForUser as any);
router.post("/rate", UserController.rateStore as any);

export default router;
