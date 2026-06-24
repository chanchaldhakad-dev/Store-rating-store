import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { authenticateToken } from "../middleware/auth.middleware";
import { validateSignupBody, validatePasswordChangeBody } from "../validators/input.validator";

const router = Router();

// Public routes
router.post("/signup", validateSignupBody, AuthController.signup);
router.post("/login", AuthController.login);
router.post("/logout", AuthController.logout);

// Protected routes
router.get("/me", authenticateToken as any, AuthController.me as any);
router.post(
  "/change-password",
  authenticateToken as any,
  validatePasswordChangeBody as any,
  AuthController.changePassword as any
);

export default router;
