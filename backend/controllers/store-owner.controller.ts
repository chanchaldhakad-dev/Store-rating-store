import { Response } from "express";
import { db } from "../models/db";
import { AuthenticatedRequest } from "../middleware/auth.middleware";

export class StoreOwnerController {
  static async getStoreDashboard(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        res.status(401).json({ success: false, message: "Unauthorized." });
        return;
      }

      // Find store belonging to this store owner
      const store = await db.findStoreByOwnerId(user.id);
      if (!store) {
        res.status(200).json({
          success: true,
          message: "No store is currently associated with this account.",
          data: {
            hasStore: false,
            averageRating: 0,
            ratings: [],
          },
        });
        return;
      }

      // Fetch all ratings for this store
      const storeRatings = await db.getRatingsForStore(store.id);
      const allUsers = await db.getUsers();

      // Calculate average rating
      const averageRating =
        storeRatings.length > 0
          ? Number((storeRatings.reduce((sum, r) => sum + r.rating, 0) / storeRatings.length).toFixed(2))
          : 0;

      // Map ratings to join with users table
      const ratingsWithUserDetails = storeRatings.map((rating) => {
        const ratingUser = allUsers.find((u) => u.id === rating.userId);
        return {
          ratingId: rating.id,
          userName: ratingUser ? ratingUser.name : "Unknown User",
          userEmail: ratingUser ? ratingUser.email : "Unknown Email",
          submittedRating: rating.rating,
          createdAt: rating.createdAt,
        };
      });

      res.status(200).json({
        success: true,
        data: {
          hasStore: true,
          storeId: store.id,
          storeName: store.name,
          storeEmail: store.email,
          storeAddress: store.address,
          averageRating,
          totalRatingsCount: storeRatings.length,
          ratings: ratingsWithUserDetails,
        },
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
