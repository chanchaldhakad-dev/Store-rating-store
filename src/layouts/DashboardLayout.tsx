import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { 
  LogOut, 
  User as UserIcon, 
  Store, 
  Users, 
  Star, 
  Key, 
  Menu, 
  X,
  TrendingUp,
  Sliders,
  ShieldCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const getNavigationLinks = () => {
    if (!user) return [];

    switch (user.role) {
      case "admin":
        return [
          { to: "/admin", label: "Overview", icon: TrendingUp },
          { to: "/admin/users", label: "User Management", icon: Users },
          { to: "/admin/stores", label: "Store Management", icon: Store },
        ];
      case "store_owner":
        return [
          { to: "/owner", label: "My Store Dashboard", icon: Store },
        ];
      case "user":
        return [
          { to: "/stores", label: "Browse Stores", icon: Store },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavigationLinks();

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-rose-950/30 text-rose-400 border-rose-900/30 text-[10px]";
      case "store_owner":
        return "bg-amber-950/30 text-amber-400 border-amber-900/30 text-[10px]";
      default:
        return "bg-blue-950/30 text-blue-400 border-blue-900/30 text-[10px]";
    }
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case "admin": return "System Admin";
      case "store_owner": return "Store Owner";
      case "user": return "Customer";
      default: return role;
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans overflow-hidden">
      {/* SIDEBAR - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-300 border-r border-slate-800 shrink-0">
        {/* Brand Header */}
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-white shadow-sm">
            <Star className="w-4 h-4 fill-current text-white" />
          </div>
          <span className="font-semibold text-white tracking-tight text-base">StoreRating Pro</span>
        </div>

        {/* User Card */}
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-slate-800 flex items-center justify-center text-slate-200 font-bold uppercase text-sm border border-slate-700">
              {user?.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <h4 className="font-semibold text-xs text-white truncate" title={user?.name}>
                {user?.name}
              </h4>
              <span className={`inline-block mt-0.5 px-1.5 py-0.2 rounded border ${getRoleBadgeColor(user?.role || "")}`}>
                {getRoleDisplayName(user?.role || "")}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          <div className="px-3 py-1 text-[10px] font-semibold text-slate-500 uppercase tracking-wider font-mono">Main Menu</div>
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                id={`nav-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                to={link.to}
                className={`flex items-center gap-3 px-3 py-2 rounded text-sm font-medium transition-all group ${
                  isActive
                    ? "bg-slate-800 text-white font-semibold"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-slate-500 group-hover:text-slate-300"}`} />
                {link.label}
              </Link>
            );
          })}

          <div className="pt-4 px-3 py-1 text-[10px] font-semibold text-slate-500 uppercase tracking-wider font-mono">Settings</div>
          <Link
            id="nav-profile"
            to="/profile"
            className={`flex items-center gap-3 px-3 py-2 rounded text-sm font-medium transition-all group ${
              location.pathname === "/profile"
                ? "bg-slate-800 text-white font-semibold"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <UserIcon className={`w-4 h-4 shrink-0 ${location.pathname === "/profile" ? "text-white" : "text-slate-500 group-hover:text-slate-300"}`} />
            My Profile
          </Link>
        </nav>

        {/* Logout Footer */}
        <div className="p-4 border-t border-slate-800">
          <button
            id="btn-sidebar-logout"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-slate-700 rounded text-sm font-medium hover:bg-slate-800 text-slate-400 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-slate-950">
        {/* MOBILE HEADER */}
        <header className="h-16 md:hidden bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 shrink-0 text-white">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-white">
              <Star className="w-4 h-4 fill-current text-white" />
            </div>
            <span className="font-semibold text-white tracking-tight text-sm">StoreRating Pro</span>
          </div>

          <button
            id="btn-mobile-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 rounded text-slate-400 hover:bg-slate-800 focus:outline-none"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="md:hidden bg-slate-900 border-b border-slate-800 px-4 py-4 space-y-4 absolute top-16 left-0 right-0 z-50 shadow-lg text-slate-300"
            >
              <div className="flex items-center gap-3 px-2 pb-3 border-b border-slate-800">
                <div className="w-9 h-9 rounded bg-slate-800 flex items-center justify-center text-slate-200 font-bold uppercase text-sm border border-slate-700">
                  {user?.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-white truncate">{user?.name}</h4>
                  <span className={`inline-block mt-0.5 px-1.5 py-0.2 rounded border ${getRoleBadgeColor(user?.role || "")}`}>
                    {getRoleDisplayName(user?.role || "")}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.to}
                      id={`mobile-nav-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                      to={link.to}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 rounded text-sm font-medium ${
                        location.pathname === link.to
                          ? "bg-slate-800 text-white font-semibold"
                          : "text-slate-400 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {link.label}
                    </Link>
                  );
                })}
                <Link
                  id="mobile-nav-profile"
                  to="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 rounded text-sm font-medium ${
                    location.pathname === "/profile"
                      ? "bg-slate-800 text-white font-semibold"
                      : "text-slate-400 hover:bg-slate-800"
                  }`}
                >
                  <UserIcon className="w-4 h-4" />
                  My Profile
                </Link>
              </div>

              <button
                id="btn-mobile-logout"
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-3 py-2 border border-slate-700 rounded text-sm font-medium hover:bg-slate-800 text-slate-400 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* HEADER - Desktop */}
        <header className="hidden md:flex h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <h1 className="font-bold text-slate-800 dark:text-slate-100 text-sm tracking-tight">
              {user?.role === "admin" ? "Administrator Dashboard" : "StoreRating System"}
              <span className="font-mono text-slate-400 dark:text-slate-500 font-normal ml-2">/ {location.pathname}</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold leading-none text-slate-800 dark:text-slate-200">{user?.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{user?.email}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-100 border border-blue-200 dark:bg-slate-800 dark:border-slate-700 flex items-center justify-center text-blue-700 dark:text-blue-400 font-bold">
              {user?.name ? user.name.substring(0, 2).toUpperCase() : "US"}
            </div>
          </div>
        </header>

        {/* MAIN BODY SCENE */}
        <main className="flex-1 p-8 overflow-y-auto min-h-0 bg-slate-50 dark:bg-slate-950">
          {children}
        </main>

        {/* Status Bar */}
        <footer className="h-8 bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center px-6 justify-between text-[10px] text-slate-500 dark:text-slate-400 font-medium shrink-0">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Database Online
            </span>
            <span>Server Latency: 24ms</span>
          </div>
          <div className="uppercase tracking-wider font-mono text-[9px]">Role: {user?.role || "GUEST"} | Version 1.0.4-stable</div>
        </footer>
      </div>
    </div>
  );
};
