import express from "express";
import authRoutes from "./routes/auth.routes";
import adminRoutes from "./routes/admin.routes";
import userRoutes from "./routes/user.routes";
import storeOwnerRoutes from "./routes/store-owner.routes";
import { errorHandler } from "./middleware/error.middleware";

const app = express();

// Standard parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simulated DB health check / initialization log
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", database: "MySQL Simulated Relational Engine" });
});

// Register routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/user", userRoutes);
app.use("/api/store-owner", storeOwnerRoutes);

// Global Error Handler (Must be registered last)
app.use(errorHandler);

export default app;
