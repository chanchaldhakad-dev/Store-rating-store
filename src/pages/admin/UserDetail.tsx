import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, Link, useNavigate } from "react-router-dom";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { 
  User as UserIcon, 
  Mail, 
  MapPin, 
  Briefcase, 
  ArrowLeft, 
  Store, 
  Star, 
  ShieldAlert,
  CalendarDays
} from "lucide-react";
import { motion } from "motion/react";

interface UserDetailData {
  id: string;
  name: string;
  email: string;
  address: string;
  role: "admin" | "user" | "store_owner";
  createdAt: string;
  store?: {
    id: string;
    name: string;
    email: string;
    address: string;
    averageRating: number;
    totalRatingsCount: number;
  } | null;
}

export const UserDetail: React.FC = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [userDetail, setUserDetail] = useState<UserDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchUserDetail = async () => {
      try {
        setIsLoading(true);
        setErrorMsg("");
        const res = await axios.get(`/api/admin/users/${userId}`);
        if (res.data.success) {
          setUserDetail(res.data.data);
        }
      } catch (err: any) {
        console.error(err);
        setErrorMsg(err.response?.data?.message || "Failed to load user credentials profile.");
      } finally {
        setIsLoading(false);
      }
    };

    if (userId) {
      fetchUserDetail();
    }
  }, [userId]);

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case "admin": return "System Admin";
      case "store_owner": return "Store Owner";
      case "user": return "Normal Customer";
      default: return role || "";
    }
  };

  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900 px-2 py-0.5 rounded text-[11px] font-semibold";
      case "store_owner":
        return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900 px-2 py-0.5 rounded text-[11px] font-semibold";
      default:
        return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900 px-2 py-0.5 rounded text-[11px] font-semibold";
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Back Link */}
        <button
          onClick={() => navigate("/admin/users")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white mb-1 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Users Directory
        </button>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-xs font-semibold flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {isLoading ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg h-64 animate-pulse"></div>
        ) : userDetail ? (
          <div className="space-y-4">
            {/* PROFILE CARD */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm space-y-4"
            >
              {/* Header profile row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded bg-blue-50 dark:bg-slate-800 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-xl border border-blue-100 dark:border-slate-700">
                    {userDetail.name.charAt(0)}
                  </div>
                  <div>
                    <h3 id="user-detail-name" className="text-lg font-bold text-slate-900 dark:text-white">{userDetail.name}</h3>
                    <span className="text-[10px] text-slate-400 font-mono">User Reference ID: {userDetail.id}</span>
                  </div>
                </div>

                <span className={`inline-block border self-start sm:self-center ${getRoleBadgeStyle(userDetail.role)}`}>
                  {getRoleDisplayName(userDetail.role)}
                </span>
              </div>

              {/* Information listings */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-2.5">
                  <Mail className="w-4.5 h-4.5 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase font-mono">Email Address</span>
                    <span id="user-detail-email" className="text-xs font-semibold text-slate-800 dark:text-slate-200 break-all">{userDetail.email}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4.5 h-4.5 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase font-mono">Physical Address</span>
                    <span id="user-detail-address" className="text-xs font-semibold text-slate-800 dark:text-slate-200">{userDetail.address}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Briefcase className="w-4.5 h-4.5 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase font-mono">Account Specifications</span>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 font-mono">Privilege Level: {userDetail.role}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <CalendarDays className="w-4.5 h-4.5 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase font-mono">Registration Date</span>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 font-mono">
                      {new Date(userDetail.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* ASSOCIATED STORE (Conditional for Store Owner role) */}
            {userDetail.role === "store_owner" && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm space-y-3.5"
              >
                <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                  <Store className="w-4.5 h-4.5 text-blue-600" />
                  Associated Store & Rating Status
                </h4>

                {userDetail.store ? (
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h5 className="font-bold text-sm text-slate-800 dark:text-white">{userDetail.store.name}</h5>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">Outlet Node ID: {userDetail.store.id}</p>
                      </div>

                      <div className="bg-blue-50 dark:bg-slate-950/30 border border-blue-100 dark:border-slate-800 rounded px-3 py-1.5 flex items-center gap-2">
                        <Star className="w-4.5 h-4.5 text-amber-400 fill-current" />
                        <div>
                          <span id="user-detail-avg-rating" className="block text-md font-bold text-slate-900 dark:text-white">
                            {userDetail.store.averageRating > 0 ? userDetail.store.averageRating : "N/A"}
                          </span>
                          <span className="block text-[8px] font-semibold text-slate-400 uppercase font-mono">
                            Average ({userDetail.store.totalRatingsCount} votes)
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="block text-[9px] font-bold text-slate-400 uppercase font-mono">Store Email</span>
                        <span className="text-xs text-slate-600 dark:text-slate-300 font-semibold">{userDetail.store.email}</span>
                      </div>
                      <div>
                        <span className="block text-[9px] font-bold text-slate-400 uppercase font-mono">Store Address</span>
                        <span className="text-xs text-slate-600 dark:text-slate-300 font-semibold">{userDetail.store.address}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p id="user-detail-no-store" className="text-xs text-slate-400 italic">
                    This store owner has not been associated with a store node yet.
                  </p>
                )}
              </motion.div>
            )}
          </div>
        ) : (
          <p className="text-center text-slate-400 py-10 text-xs">Credentials profile not loaded.</p>
        )}
      </div>
    </DashboardLayout>
  );
};
