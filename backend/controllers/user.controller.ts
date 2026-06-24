import { Response } from "express";
import { db } from "../models/db";
import { AuthenticatedRequest } from "../middleware/auth.middleware";

export class UserController {
  // 1. Get Store Listings with overall ratings and user-specific ratings
  static async listStoresForUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        res.status(401).json({ success: false, message: "Unauthorized." });
        return;
      }

      const { searchName, searchAddress } = req.query;

      let stores = await db.getStores();
      const ratings = await db.getRatings();

      // Filter stores
      if (searchName) {
        stores = stores.filter((s) =>
          s.name.toLowerCase().includes(String(searchName).toLowerCase())
        );
      }
      if (searchAddress) {
        stores = stores.filter((s) =>
          s.address.toLowerCase().includes(String(searchAddress).toLowerCase())
        );
      }

      // Map stores to include overall rating and current user's rating
      const storeListings = stores.map((store) => {
        const storeRatings = ratings.filter((r) => r.storeId === store.id);
        const overallRating =
          storeRatings.length > 0
            ? Number((storeRatings.reduce((sum, r) => sum + r.rating, 0) / storeRatings.length).toFixed(2))
            : 0;

        const userRatingObj = storeRatings.find((r) => r.userId === user.id);
        const userSubmittedRating = userRatingObj ? userRatingObj.rating : null;

        return {
          id: store.id,
          name: store.name,
          email: store.email,
          address: store.address,
          overallRating,
          userSubmittedRating,
        };
      });

      res.status(200).json({
        success: true,
        data: storeListings,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // 2. Submit or Update Rating
  static async rateStore(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        res.status(401).json({ success: false, message: "Unauthorized." });
        return;
      }

      const { storeId, rating } = req.body;

      if (!storeId) {
        res.status(400).json({ success: false, message: "Store ID is required." });
        return;
      }

      const ratingValue = Number(rating);
      if (isNaN(ratingValue) || ratingValue < 1 || ratingValue > 5) {
        res.status(400).json({ success: false, message: "Rating must be an integer between 1 and 5." });
        return;
      }

      // Verify store exists
      const store = await db.findStoreById(storeId);
      if (!store) {
        res.status(404).json({ success: false, message: "Store not found." });
        return;
      }

      // Prohibit store owners from rating their own store (good professional business logic!)
      if (store.ownerId === user.id) {
        res.status(400).json({
          success: false,
          message: "You cannot submit a rating for your own store.",
        });
        return;
      }

      const savedRating = await db.submitOrUpdateRating(user.id, storeId, ratingValue);

      res.status(200).json({
        success: true,
        message: "Rating submitted successfully.",
        data: savedRating,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
