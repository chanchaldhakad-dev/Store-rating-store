import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { 
  Store, 
  Star, 
  Users, 
  ShieldAlert, 
  FolderSync, 
  KeyRound,
  Mail,
  MapPin,
  MessageSquare
} from "lucide-react";
import { motion } from "motion/react";

interface RatingDetails {
  ratingId: string;
  userName: string;
  userEmail: string;
  submittedRating: number;
  createdAt: string;
}

interface OwnerDashboardData {
  hasStore: boolean;
  storeId?: string;
  storeName?: string;
  storeEmail?: string;
  storeAddress?: string;
  averageRating: number;
  totalRatingsCount: number;
  ratings: RatingDetails[];
}

export const OwnerDashboard: React.FC = () => {
  const [data, setData] = useState<OwnerDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchDashboard = async () => {
    try {
      setIsLoading(true);
      setErrorMsg("");
      const res = await axios.get("/api/store-owner/dashboard");
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Failed to query store owners metrics.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-4 max-w-5xl mx-auto">
        {/* Header Title Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              My Store Dashboard
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Real-time analytics of customer satisfaction, store specifications, and rating feedback
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="btn-owner-refresh"
              onClick={fetchDashboard}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-md text-xs font-semibold bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 cursor-pointer"
            >
              <FolderSync className="w-4 h-4 text-blue-600" />
              Sync Feedback
            </button>
            <Link
              id="btn-owner-change-pw-shortcut"
              to="/profile"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-semibold shadow-sm cursor-pointer transition-colors"
            >
              <KeyRound className="w-4 h-4" />
              Update Password
            </Link>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-xs font-semibold flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {isLoading ? (
          <div className="h-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg animate-pulse"></div>
        ) : !data || !data.hasStore ? (
          <div id="owner-no-store-state" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded bg-amber-50 dark:bg-amber-950/20 text-amber-500 flex items-center justify-center mx-auto border border-amber-100">
              <Store className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">No Store Associated</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Your store owner account is currently not associated with an active outlet node. Please contact the System Administrator to link your storefront.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* OVERVIEW STATS & DETAILS */}
            <div className="md:col-span-1 space-y-4">
              {/* Score card */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm flex flex-col items-center text-center space-y-3"
              >
                <span className="block text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">
                  Average Store Rating Score
                </span>
                
                <div className="relative flex items-center justify-center py-2">
                  <Star className="w-20 h-20 text-amber-400/5 fill-current" />
                  <div className="absolute flex flex-col items-center">
                    <span id="owner-avg-rating" className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                      {data.averageRating > 0 ? data.averageRating : "0.00"}
                    </span>
                    <span className="text-[9px] font-bold text-amber-500 flex items-center gap-0.5 mt-0.5">
                      <Star className="w-3 h-3 fill-current" />
                      Satisfaction Score
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 w-full flex justify-around">
                  <div>
                    <span id="owner-total-ratings-count" className="block text-md font-bold text-slate-900 dark:text-white">
                      {data.totalRatingsCount}
                    </span>
                    <span className="block text-[8px] font-bold text-slate-400 uppercase font-mono">
                      Reviews Count
                    </span>
                  </div>
                  <div>
                    <span className="block text-md font-bold text-blue-600 dark:text-blue-400 font-sans">
                      100%
                    </span>
                    <span className="block text-[8px] font-bold text-slate-400 uppercase font-mono">
                      SQL Integrity
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Outlet details card */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.05 }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm space-y-3"
              >
                <h4 className="font-bold text-[9px] font-mono text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5">
                  Outlet Properties
                </h4>

                <div className="space-y-2.5 text-xs">
                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase font-mono">Registered Store Name</span>
                    <span id="owner-store-name" className="font-bold text-slate-800 dark:text-gray-200 mt-0.5 block">{data.storeName}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase font-mono">Contact Email</span>
                      <span id="owner-store-email" className="text-slate-600 dark:text-slate-350 break-all">{data.storeEmail}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase font-mono">Physical Address</span>
                      <span id="owner-store-address" className="text-slate-600 dark:text-slate-350">{data.storeAddress}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* LIST OF USERS WHO RATED STORE */}
            <div className="md:col-span-2">
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm h-full flex flex-col"
              >
                <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2 mb-3 shrink-0">
                  <Users className="w-4.5 h-4.5 text-blue-600" />
                  Ratings Log & Voter Demographics
                </h3>

                {data.ratings.length === 0 ? (
                  <div id="owner-empty-ratings-state" className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2 text-slate-400">
                    <MessageSquare className="w-8 h-8 text-slate-300" />
                    <p className="text-xs">No customers have submitted ratings for this store yet.</p>
                  </div>
                ) : (
                  <div className="flex-1 overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                      <thead className="bg-slate-50 dark:bg-slate-900/40">
                        <tr>
                          <th scope="col" className="px-3 py-2 text-left text-[9px] font-bold text-slate-400 uppercase font-mono">
                            Customer Name
                          </th>
                          <th scope="col" className="px-3 py-2 text-left text-[9px] font-bold text-slate-400 uppercase font-mono">
                            Voter Email Address
                          </th>
                          <th scope="col" className="px-3 py-2 text-right text-[9px] font-bold text-slate-400 uppercase font-mono">
                            Submitted Rating
                          </th>
                        </tr>
                      </thead>
                      <tbody id="owner-ratings-table-body" className="divide-y divide-slate-100 dark:divide-slate-850 text-xs">
                        {data.ratings.map((rating) => (
                          <tr key={rating.ratingId} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/30 transition-colors">
                            <td className="px-3 py-2 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-[10px] uppercase border border-blue-100">
                                  {rating.userName.charAt(0)}
                                </div>
                                <span className="font-semibold text-slate-900 dark:text-white">{rating.userName}</span>
                              </div>
                            </td>
                            <td className="px-3 py-2 text-slate-500 dark:text-slate-300 whitespace-nowrap">
                              {rating.userEmail}
                            </td>
                            <td className="px-3 py-2 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded border border-amber-100 dark:border-amber-900">
                                <Star className="w-3 h-3 text-amber-500 fill-current" />
                                <span className="font-bold text-slate-900 dark:text-white text-[11px]">{rating.submittedRating} stars</span>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
