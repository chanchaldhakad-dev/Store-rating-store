import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { 
  Users, 
  Search, 
  UserPlus, 
  ArrowUpDown, 
  Filter, 
  X, 
  Eye, 
  EyeOff,
  Check, 
  ShieldAlert, 
  User as UserIcon, 
  Mail, 
  MapPin, 
  Lock,
  Briefcase
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface UserListEntry {
  id: string;
  name: string;
  email: string;
  address: string;
  role: "admin" | "user" | "store_owner";
  createdAt: string;
}

export const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<UserListEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Filters & Sorting state
  const [searchName, setSearchName] = useState("");
  const [searchEmail, setSearchEmail] = useState("");
  const [searchAddress, setSearchAddress] = useState("");
  const [searchRole, setSearchRole] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Form State
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formRole, setFormRole] = useState<"admin" | "user" | "store_owner">("user");
  const [showPassword, setShowPassword] = useState(false);
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Form visual live validations
  const [valName, setValName] = useState({ length: false, touched: false });
  const [valEmail, setValEmail] = useState({ valid: false, touched: false });
  const [valAddress, setValAddress] = useState({ valid: false, touched: false });
  const [valPassword, setValPassword] = useState({
    length: false,
    uppercase: false,
    specialChar: false,
    touched: false,
  });

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      setErrorMsg("");
      const params = {
        searchName,
        searchEmail,
        searchAddress,
        searchRole,
        sortBy,
        sortOrder,
      };
      const res = await axios.get("/api/admin/users", { params });
      if (res.data.success) {
        setUsers(res.data.data);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Failed to query users database.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [searchName, searchEmail, searchAddress, searchRole, sortBy, sortOrder]);

  // Live validator watchers for modal form
  useEffect(() => {
    setValName({ length: formName.length >= 20 && formName.length <= 60, touched: formName.length > 0 });
  }, [formName]);

  useEffect(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    setValEmail({ valid: emailRegex.test(formEmail), touched: formEmail.length > 0 });
  }, [formEmail]);

  useEffect(() => {
    setValAddress({ valid: formAddress.length > 0 && formAddress.length <= 400, touched: formAddress.length > 0 });
  }, [formAddress]);

  useEffect(() => {
    setValPassword({
      length: formPassword.length >= 8 && formPassword.length <= 16,
      uppercase: /[A-Z]/.test(formPassword),
      specialChar: /[^A-Za-z0-9]/.test(formPassword),
      touched: formPassword.length > 0,
    });
  }, [formPassword]);

  const toggleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const isFormValid = () => {
    return (
      formName.length >= 20 &&
      formName.length <= 60 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail) &&
      formAddress.length > 0 &&
      formAddress.length <= 400 &&
      formPassword.length >= 8 &&
      formPassword.length <= 16 &&
      /[A-Z]/.test(formPassword) &&
      /[^A-Za-z0-9]/.test(formPassword)
    );
  };

  const handleAddUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSuccessMsg("");

    // Set touched triggers
    setValName({ length: formName.length >= 20 && formName.length <= 60, touched: true });
    setValEmail({ valid: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail), touched: true });
    setValAddress({ valid: formAddress.length > 0 && formAddress.length <= 400, touched: true });
    setValPassword({
      length: formPassword.length >= 8 && formPassword.length <= 16,
      uppercase: /[A-Z]/.test(formPassword),
      specialChar: /[^A-Za-z0-9]/.test(formPassword),
      touched: true,
    });

    if (!isFormValid()) {
      setFormError("Form contains validation errors. Please check requirements.");
      return;
    }

    setIsFormSubmitting(true);
    try {
      const payload = {
        name: formName,
        email: formEmail,
        password: formPassword,
        address: formAddress,
        role: formRole,
      };
      const res = await axios.post("/api/admin/users", payload);
      if (res.data.success) {
        setSuccessMsg(`Account created successfully for ${res.data.data.name}`);
        setIsModalOpen(false);
        // Reset states
        setFormName("");
        setFormEmail("");
        setFormAddress("");
        setFormPassword("");
        setFormRole("user");
        fetchUsers();
      }
    } catch (err: any) {
      console.error(err);
      const errorsList = err.response?.data?.errors;
      if (errorsList && errorsList.length > 0) {
        setFormError(errorsList[0].message);
      } else {
        setFormError(err.response?.data?.message || "Failed to add user.");
      }
    } finally {
      setIsFormSubmitting(false);
    }
  };

  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900 text-[10px] px-1.5 py-0.5 rounded";
      case "store_owner":
        return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900 text-[10px] px-1.5 py-0.5 rounded";
      default:
        return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900 text-[10px] px-1.5 py-0.5 rounded";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Header section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              User Registrations Database
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Listing, filtering, sorting and detailed administrative profiles of all system users
            </p>
          </div>
          <button
            id="btn-add-user-modal"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Add System User / Admin
          </button>
        </div>

        {successMsg && (
          <div id="user-success-alert" className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-md text-xs font-semibold">
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div id="user-error-alert" className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* SEARCH & FILTERS CONTROLS */}
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5">
            <Filter className="w-3.5 h-3.5 text-blue-600" />
            Search Database Filters
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase font-mono mb-1">Filter Name</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="filter-name"
                  type="text"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  placeholder="e.g. System Admin"
                  className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:border-slate-850 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase font-mono mb-1">Filter Email</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="filter-email"
                  type="text"
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                  placeholder="e.g. admin@store"
                  className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:border-slate-850 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase font-mono mb-1">Filter Address</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="filter-address"
                  type="text"
                  value={searchAddress}
                  onChange={(e) => setSearchAddress(e.target.value)}
                  placeholder="e.g. Los Angeles"
                  className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:border-slate-850 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase font-mono mb-1">Filter Role</label>
              <select
                id="filter-role"
                value={searchRole}
                onChange={(e) => setSearchRole(e.target.value)}
                className="block w-full px-2 py-1.5 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:border-slate-850 dark:bg-slate-950 dark:text-white"
              >
                <option value="">All Roles</option>
                <option value="admin">System Admin</option>
                <option value="store_owner">Store Owner</option>
                <option value="user">Normal Customer</option>
              </select>
            </div>
          </div>
        </div>

        {/* USERS DATA TABLE */}
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-slate-900/40">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase font-mono">
                    <button onClick={() => toggleSort("name")} className="flex items-center gap-1.5 hover:text-slate-900 focus:outline-none dark:hover:text-white">
                      User Name
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase font-mono">
                    <button onClick={() => toggleSort("email")} className="flex items-center gap-1.5 hover:text-slate-900 focus:outline-none dark:hover:text-white">
                      Email Address
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase font-mono">
                    <button onClick={() => toggleSort("address")} className="flex items-center gap-1.5 hover:text-slate-900 focus:outline-none dark:hover:text-white">
                      Physical Address
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase font-mono">
                    <button onClick={() => toggleSort("role")} className="flex items-center gap-1.5 hover:text-slate-900 focus:outline-none dark:hover:text-white">
                      System Role
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right text-[10px] font-bold text-slate-400 uppercase font-mono">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                      <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin inline-block mr-2"></span>
                      Fetching records...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                      No matching user records found.
                    </td>
                  </tr>
                ) : (
                  users.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/30 transition-colors">
                      <td className="px-4 py-2 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded bg-blue-50 dark:bg-slate-800 flex items-center justify-center font-bold text-blue-600 dark:text-blue-400 text-[11px] border border-blue-100 dark:border-slate-700">
                            {item.name.charAt(0)}
                          </div>
                          <span className="font-semibold text-slate-900 dark:text-white">{item.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-slate-600 dark:text-slate-300">
                        {item.email}
                      </td>
                      <td className="px-4 py-2 max-w-xs truncate text-slate-500 dark:text-slate-400" title={item.address}>
                        {item.address}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap">
                        <span className={`inline-block ${getRoleBadgeStyle(item.role)}`}>
                          {item.role === "store_owner" ? "Store Owner" : item.role === "admin" ? "Admin" : "Customer"}
                        </span>
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-right">
                        <Link
                          id={`btn-view-user-${item.id}`}
                          to={`/admin/users/${item.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-200 dark:border-slate-750 rounded text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-850 dark:hover:text-white cursor-pointer transition-colors"
                        >
                          <Eye className="w-3 h-3" />
                          View Detail
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* MODAL DRAWER - ADD USER */}
        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
              >
                {/* Modal Header */}
                <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/60">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-blue-600" />
                    Register System Account
                  </h3>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="p-1 rounded text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Modal Body / Form */}
                <form onSubmit={handleAddUserSubmit} className="p-5 space-y-3.5">
                  {formError && (
                    <div className="p-2.5 bg-red-50 border border-red-200 text-red-600 rounded-md text-xs font-medium flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* Role */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Assigned Role</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                        <Briefcase className="h-4 w-4 text-slate-400" />
                      </div>
                      <select
                        id="form-role"
                        value={formRole}
                        onChange={(e) => setFormRole(e.target.value as any)}
                        className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                      >
                        <option value="user">Normal User (Customer)</option>
                        <option value="store_owner">Store Owner</option>
                        <option value="admin">System Administrator</option>
                      </select>
                    </div>
                  </div>

                  {/* Name */}
                  <div>
                    <div className="flex justify-between items-center">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">User Name</label>
                      <span className={`text-[9px] font-mono ${formName.length < 20 || formName.length > 60 ? "text-amber-500" : "text-emerald-500"}`}>
                        {formName.length}/20-60
                      </span>
                    </div>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                        <UserIcon className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        id="form-name"
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        className={`block w-full pl-8 pr-3 py-1.5 border rounded-md bg-slate-50 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-950 dark:text-white ${
                          valName.touched && !valName.length ? "border-red-300 dark:border-red-900 focus:ring-red-500" : "border-slate-200 dark:border-slate-800"
                        }`}
                        placeholder="e.g. Michael Jordan Administrator"
                      />
                    </div>
                    {valName.touched && !valName.length && (
                      <p className="mt-1 text-[10px] text-red-500 font-medium">Name must be 20 to 60 characters.</p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Email Address</label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                        <Mail className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        id="form-email"
                        type="email"
                        required
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        className={`block w-full pl-8 pr-3 py-1.5 border rounded-md bg-slate-50 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-950 dark:text-white ${
                          valEmail.touched && !valEmail.valid ? "border-red-300 dark:border-red-900 focus:ring-red-500" : "border-slate-200 dark:border-slate-800"
                        }`}
                        placeholder="user@example.com"
                      />
                    </div>
                  </div>

                  {/* Address */}
                  <div>
                    <div className="flex justify-between items-center">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Physical Address</label>
                      <span className="text-[9px] font-mono text-slate-400">{formAddress.length}/400 max</span>
                    </div>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-2.5 pt-2 flex items-start pointer-events-none">
                        <MapPin className="h-4 w-4 text-slate-400" />
                      </div>
                      <textarea
                        id="form-address"
                        rows={2}
                        required
                        value={formAddress}
                        onChange={(e) => setFormAddress(e.target.value)}
                        className={`block w-full pl-8 pr-3 py-1.5 border rounded-md bg-slate-50 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-950 dark:text-white ${
                          valAddress.touched && !valAddress.valid ? "border-red-300 dark:border-red-900 focus:ring-red-500" : "border-slate-200 dark:border-slate-800"
                        }`}
                        placeholder="Mailing address"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Password</label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                        <Lock className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        id="form-password"
                        type={showPassword ? "text" : "password"}
                        required
                        value={formPassword}
                        onChange={(e) => setFormPassword(e.target.value)}
                        className="block w-full pl-8 pr-9 py-1.5 border border-slate-200 rounded-md bg-slate-50 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                        placeholder="Secure Password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    {formPassword && (
                      <div className="mt-1.5 bg-slate-50 dark:bg-slate-950 p-2 rounded-md border border-slate-150 dark:border-slate-800 space-y-0.5 text-[10px]">
                        <div className="flex items-center gap-1">
                          {valPassword.length ? <Check className="w-3 h-3 text-emerald-500" /> : <X className="w-3 h-3 text-slate-300" />}
                          <span>8 to 16 characters</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {valPassword.uppercase ? <Check className="w-3 h-3 text-emerald-500" /> : <X className="w-3 h-3 text-slate-300" />}
                          <span>At least one uppercase letter</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {valPassword.specialChar ? <Check className="w-3 h-3 text-emerald-500" /> : <X className="w-3 h-3 text-slate-300" />}
                          <span>At least one special character</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Submit buttons */}
                  <div className="pt-3 border-t border-slate-150 dark:border-slate-800 flex gap-2.5 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-3 py-1.5 border border-slate-200 rounded-md text-[11px] font-semibold bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      id="btn-submit-add-user"
                      type="submit"
                      disabled={isFormSubmitting || !isFormValid()}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-[11px] font-semibold disabled:opacity-40 cursor-pointer transition-colors"
                    >
                      {isFormSubmitting ? "Saving..." : "Add User Account"}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
};
