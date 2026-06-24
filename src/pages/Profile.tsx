import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { 
  ShieldCheck, 
  MapPin, 
  Mail, 
  User as UserIcon, 
  KeyRound, 
  Check, 
  X, 
  AlertCircle 
} from "lucide-react";
import { motion } from "motion/react";

export const Profile: React.FC = () => {
  const { user, changePassword } = useAuth();
  
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [valPassword, setValPassword] = useState({
    length: false,
    uppercase: false,
    specialChar: false,
  });

  const handleNewPasswordChange = (val: string) => {
    setNewPassword(val);
    setValPassword({
      length: val.length >= 8 && val.length <= 16,
      uppercase: /[A-Z]/.test(val),
      specialChar: /[^A-Za-z0-9]/.test(val),
    });
  };

  const isPasswordValid = () => {
    return valPassword.length && valPassword.uppercase && valPassword.specialChar;
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");

    if (!oldPassword || !newPassword) {
      setErrorMsg("Both current and new passwords are required.");
      return;
    }

    if (!isPasswordValid()) {
      setErrorMsg("New password does not satisfy strength requirements.");
      return;
    }

    setIsSubmitting(true);
    try {
      await changePassword(oldPassword, newPassword);
      setSuccessMsg("Password changed successfully.");
      setOldPassword("");
      setNewPassword("");
      setValPassword({ length: false, uppercase: false, specialChar: false });
    } catch (err: any) {
      console.error(err);
      const errors = err.response?.data?.errors;
      if (errors && errors.length > 0) {
        setErrorMsg(errors[0].message);
      } else {
        setErrorMsg(err.response?.data?.message || "Failed to change password. Please check current password.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case "admin": return "System Admin";
      case "store_owner": return "Store Owner";
      case "user": return "Normal Customer";
      default: return role;
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex flex-col gap-1.5 pb-2 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Profile Account
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            View user specifications and update login credentials securely
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* PROFILE SUMMARY */}
          <div className="md:col-span-1 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-2xl uppercase">
              {user?.name.charAt(0)}
            </div>
            <h3 className="mt-3 font-bold text-sm text-slate-900 dark:text-white">{user?.name}</h3>
            <span className="mt-1.5 text-[9px] font-bold uppercase font-mono tracking-wider px-2 py-0.5 bg-blue-50 text-blue-800 dark:bg-slate-950/40 dark:text-blue-300 rounded border border-blue-100 dark:border-slate-900">
              {getRoleDisplayName(user?.role || "")}
            </span>

            <div className="mt-4 w-full pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3 text-left text-xs">
              <div className="flex items-start gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <div className="overflow-hidden">
                  <span className="block text-[9px] font-bold text-slate-400 uppercase font-mono">Email</span>
                  <span className="text-slate-600 dark:text-slate-300 break-all">{user?.email}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase font-mono">Address</span>
                  <span className="text-slate-600 dark:text-slate-300">{user?.address}</span>
                </div>
              </div>
            </div>
          </div>

          {/* CHANGE PASSWORD */}
          <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5 mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
              <KeyRound className="w-4 h-4 text-blue-600" />
              Change Credentials Password
            </h3>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              {successMsg && (
                <div id="profile-success" className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-md text-xs font-semibold flex items-center gap-2 dark:bg-emerald-950/20 dark:border-emerald-900 dark:text-emerald-400">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div id="profile-error" className="p-2.5 bg-red-50 border border-red-200 text-red-600 rounded-md text-xs font-semibold flex items-start gap-2 dark:bg-red-950/20 dark:border-red-900 dark:text-red-400">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label htmlFor="oldPassword" className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                  Current Password
                </label>
                <input
                  id="oldPassword"
                  type="password"
                  required
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="mt-1 block w-full px-2.5 py-1.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  placeholder="Enter current password"
                />
              </div>

              <div>
                <label htmlFor="newPassword" className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                  New Password
                </label>
                <input
                  id="newPassword"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => handleNewPasswordChange(e.target.value)}
                  className="mt-1 block w-full px-2.5 py-1.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  placeholder="Enter new strong password"
                />
              </div>

              {/* Password checklist visualizer */}
              {newPassword && (
                <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-md border border-slate-150 dark:border-slate-850 space-y-1 text-[11px]">
                  <p className="font-bold text-[9px] text-slate-400 uppercase font-mono tracking-wider">
                    New Password Checklist:
                  </p>
                  <div className="flex items-center gap-1.5 font-semibold">
                    {valPassword.length ? (
                      <Check className="w-3.5 h-3.5 text-blue-600" />
                    ) : (
                      <X className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600" />
                    )}
                    <span className={valPassword.length ? "text-blue-600 dark:text-blue-400" : "text-slate-500"}>
                      8 to 16 characters in length
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 font-semibold">
                    {valPassword.uppercase ? (
                      <Check className="w-3.5 h-3.5 text-blue-600" />
                    ) : (
                      <X className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600" />
                    )}
                    <span className={valPassword.uppercase ? "text-blue-600 dark:text-blue-400" : "text-slate-500"}>
                      At least one UPPERCASE letter (A-Z)
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 font-semibold">
                    {valPassword.specialChar ? (
                      <Check className="w-3.5 h-3.5 text-blue-600" />
                    ) : (
                      <X className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600" />
                    )}
                    <span className={valPassword.specialChar ? "text-blue-600 dark:text-blue-400" : "text-slate-500"}>
                      At least one special character
                    </span>
                  </div>
                </div>
              )}

              <div className="pt-1">
                <button
                  id="btn-update-password"
                  type="submit"
                  disabled={isSubmitting || !isPasswordValid()}
                  className="w-full flex justify-center items-center gap-1.5 py-2 px-4 border border-transparent rounded-md shadow-sm text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-40 transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    "Update Profile Password"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
