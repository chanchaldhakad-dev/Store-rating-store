import React, { useState, useEffect } from "react";
import axios from "axios";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { 
  Users, 
  Store, 
  Star, 
  ShieldAlert, 
  PlusCircle, 
  ArrowRight,
  TrendingUp,
  FolderSync
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";

interface DashboardStats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      setErrorMsg("");
      const res = await axios.get("/api/admin/stats");
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Failed to retrieve dashboard metrics from simulated database.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page title header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              System Admin Dashboard Overview
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Overview of global metrics, registrations, rating frequencies, and administrative entries
            </p>
          </div>
          <button
            id="btn-refresh-stats"
            onClick={fetchStats}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-md text-xs font-semibold bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-850 cursor-pointer text-slate-700 dark:text-slate-300 transition-colors shadow-sm"
          >
            <FolderSync className="w-3.5 h-3.5 text-blue-600 animate-spin-slow" />
            Synchronize Data
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-xs font-medium flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* METRICS CARDS GRID */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white dark:bg-slate-900 h-24 rounded-lg border border-slate-200 dark:border-slate-800 animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Total Users card */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:scale-105 transition-transform">
                <Users className="w-16 h-16 text-slate-900 dark:text-white" />
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 rounded border border-rose-100 dark:border-rose-900/30">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Total System Users</span>
                  <span id="metric-total-users" className="block text-2xl font-bold tracking-tight mt-0.5 text-slate-900 dark:text-white">
                    {stats?.totalUsers || 0}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Total Stores card */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:scale-105 transition-transform">
                <Store className="w-16 h-16 text-slate-900 dark:text-white" />
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 rounded border border-amber-100 dark:border-amber-900/30">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Total Stores Registered</span>
                  <span id="metric-total-stores" className="block text-2xl font-bold tracking-tight mt-0.5 text-slate-900 dark:text-white">
                    {stats?.totalStores || 0}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Total Ratings card */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:scale-105 transition-transform">
                <Star className="w-16 h-16 text-slate-900 dark:text-white" />
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 rounded border border-blue-100 dark:border-blue-900/30">
                  <Star className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Total Ratings Submitted</span>
                  <span id="metric-total-ratings" className="block text-2xl font-bold tracking-tight mt-0.5 text-slate-900 dark:text-white">
                    {stats?.totalRatings || 0}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* QUICK SHORTCUTS */}
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-0.5">Administrative Portals</h3>
          <p className="text-xs text-slate-400 mb-4">Take immediate actions, add users, register owners, or deploy new storefront nodes</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              id="link-admin-users"
              to="/admin/users"
              className="flex items-center justify-between p-3 rounded-md border border-slate-100 hover:border-blue-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-blue-950 dark:hover:bg-slate-900/40 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 rounded">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">User & Admin Management</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Add users/admins, view profiles, filter databases</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform group-hover:text-blue-600" />
            </Link>

            <Link
              id="link-admin-stores"
              to="/admin/stores"
              className="flex items-center justify-between p-3 rounded-md border border-slate-100 hover:border-blue-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-blue-950 dark:hover:bg-slate-900/40 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 rounded">
                  <Store className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">Store & Outlets Management</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Register stores, assign owners, view rating listings</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform group-hover:text-blue-600" />
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
