import { Response } from "express";
import bcrypt from "bcryptjs";
import { db } from "../models/db";
import { AuthenticatedRequest } from "../middleware/auth.middleware";

export class AdminController {
  // 1. Admin Dashboard Stats
  static async getDashboardStats(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const users = await db.getUsers();
      const stores = await db.getStores();
      const ratings = await db.getRatings();

      res.status(200).json({
        success: true,
        data: {
          totalUsers: users.length,
          totalStores: stores.length,
          totalRatings: ratings.length,
        },
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // 2. Add Store
  static async addStore(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { name, email, address, ownerId } = req.body;

      // Check if email already exists
      const stores = await db.getStores();
      const exists = stores.some((s) => s.email.toLowerCase() === email.toLowerCase());
      if (exists) {
        res.status(400).json({
          success: false,
          message: "Store creation failed.",
          errors: [{ field: "email", message: "Email is already registered for another store." }],
        });
        return;
      }

      // If ownerId is provided, verify it points to a user with role 'store_owner'
      if (ownerId) {
        const ownerUser = await db.findUserById(ownerId);
        if (!ownerUser || ownerUser.role !== "store_owner") {
          res.status(400).json({
            success: false,
            message: "Invalid store owner ID. User must exist and have the 'store_owner' role.",
          });
          return;
        }
      }

      const newStore = await db.createStore({
        name,
        email,
        address,
        ownerId: ownerId || null,
      });

      res.status(201).json({
        success: true,
        message: "Store created successfully.",
        data: newStore,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // 3. Add User / Admin
  static async addUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { name, email, password, address, role } = req.body;

      // Validate email uniqueness
      const existingUser = await db.findUserByEmail(email);
      if (existingUser) {
        res.status(400).json({
          success: false,
          message: "User creation failed.",
          errors: [{ field: "email", message: "Email is already registered." }],
        });
        return;
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const newUser = await db.createUser({
        name,
        email,
        passwordHash,
        address,
        role: role || "user",
      });

      res.status(201).json({
        success: true,
        message: "User created successfully.",
        data: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          address: newUser.address,
          role: newUser.role,
        },
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // 4. Stores List (with sorting and filtering)
  static async listStores(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { searchName, searchEmail, searchAddress, sortBy = "name", sortOrder = "asc" } = req.query;

      let stores = await db.getStores();
      const ratings = await db.getRatings();

      // Compute Overall (Average) Rating for each store
      const storesWithRatings = stores.map((store) => {
        const storeRatings = ratings.filter((r) => r.storeId === store.id);
        const overallRating =
          storeRatings.length > 0
            ? Number((storeRatings.reduce((sum, r) => sum + r.rating, 0) / storeRatings.length).toFixed(2))
            : 0;

        return {
          ...store,
          overallRating,
        };
      });

      // Filtering
      let filteredStores = storesWithRatings;
      if (searchName) {
        filteredStores = filteredStores.filter((s) =>
          s.name.toLowerCase().includes(String(searchName).toLowerCase())
        );
      }
      if (searchEmail) {
        filteredStores = filteredStores.filter((s) =>
          s.email.toLowerCase().includes(String(searchEmail).toLowerCase())
        );
      }
      if (searchAddress) {
        filteredStores = filteredStores.filter((s) =>
          s.address.toLowerCase().includes(String(searchAddress).toLowerCase())
        );
      }

      // Sorting
      filteredStores.sort((a: any, b: any) => {
        let valA = a[String(sortBy)];
        let valB = b[String(sortBy)];

        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();

        if (valA < valB) return sortOrder === "asc" ? -1 : 1;
        if (valA > valB) return sortOrder === "asc" ? 1 : -1;
        return 0;
      });

      res.status(200).json({
        success: true,
        data: filteredStores,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // 5. Users List (with sorting and filtering)
  static async listUsers(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { searchName, searchEmail, searchAddress, searchRole, sortBy = "name", sortOrder = "asc" } = req.query;

      let users = await db.getUsers();

      // Filter fields
      let filteredUsers = users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        address: u.address,
        role: u.role,
        createdAt: u.createdAt,
      }));

      if (searchName) {
        filteredUsers = filteredUsers.filter((u) =>
          u.name.toLowerCase().includes(String(searchName).toLowerCase())
        );
      }
      if (searchEmail) {
        filteredUsers = filteredUsers.filter((u) =>
          u.email.toLowerCase().includes(String(searchEmail).toLowerCase())
        );
      }
      if (searchAddress) {
        filteredUsers = filteredUsers.filter((u) =>
          u.address.toLowerCase().includes(String(searchAddress).toLowerCase())
        );
      }
      if (searchRole) {
        filteredUsers = filteredUsers.filter((u) => u.role === String(searchRole));
      }

      // Sorting
      filteredUsers.sort((a: any, b: any) => {
        let valA = a[String(sortBy)];
        let valB = b[String(sortBy)];

        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();

        if (valA < valB) return sortOrder === "asc" ? -1 : 1;
        if (valA > valB) return sortOrder === "asc" ? 1 : -1;
        return 0;
      });

      res.status(200).json({
        success: true,
        data: filteredUsers,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // 6. User Detail Page
  static async getUserDetail(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { userId } = req.params;

      const user = await db.findUserById(userId);
      if (!user) {
        res.status(404).json({ success: false, message: "User not found." });
        return;
      }

      const responseData: any = {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
        createdAt: user.createdAt,
      };

      // If user is a store owner, calculate and show their average store rating
      if (user.role === "store_owner") {
        const store = await db.findStoreByOwnerId(user.id);
        if (store) {
          const storeRatings = await db.getRatingsForStore(store.id);
          const averageRating =
            storeRatings.length > 0
              ? Number((storeRatings.reduce((sum, r) => sum + r.rating, 0) / storeRatings.length).toFixed(2))
              : 0;

          responseData.store = {
            id: store.id,
            name: store.name,
            email: store.email,
            address: store.address,
            averageRating,
            totalRatingsCount: storeRatings.length,
          };
        } else {
          responseData.store = null;
        }
      }

      res.status(200).json({
        success: true,
        data: responseData,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
