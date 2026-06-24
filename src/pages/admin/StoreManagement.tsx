import React, { useState, useEffect } from "react";
import axios from "axios";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { 
  Store, 
  Search, 
  PlusCircle, 
  ArrowUpDown, 
  Filter, 
  X, 
  ShieldAlert, 
  Mail, 
  MapPin, 
  User as UserIcon,
  Star
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface StoreListEntry {
  id: string;
  name: string;
  email: string;
  address: string;
  ownerId: string | null;
  overallRating: number;
}

interface OwnerOption {
  id: string;
  name: string;
  email: string;
}

export const StoreManagement: React.FC = () => {
  const [stores, setStores] = useState<StoreListEntry[]>([]);
  const [owners, setOwners] = useState<OwnerOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Filters & Sorting state
  const [searchName, setSearchName] = useState("");
  const [searchEmail, setSearchEmail] = useState("");
  const [searchAddress, setSearchAddress] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Form State
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formOwnerId, setFormOwnerId] = useState("");
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchStoresAndOwners = async () => {
    try {
      setIsLoading(true);
      setErrorMsg("");

      // Query stores with filters
      const params = {
        searchName,
        searchEmail,
        searchAddress,
        sortBy,
        sortOrder,
      };
      const storesRes = await axios.get("/api/admin/stores", { params });
      
      // Query users to filter out possible store owners
      const usersRes = await axios.get("/api/admin/users");

      if (storesRes.data.success) {
        setStores(storesRes.data.data);
      }

      if (usersRes.data.success) {
        // Find users with role 'store_owner'
        const storeOwners = usersRes.data.data.filter((u: any) => u.role === "store_owner");
        setOwners(storeOwners);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Failed to query stores data from database.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStoresAndOwners();
  }, [searchName, searchEmail, searchAddress, sortBy, sortOrder]);

  const toggleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const handleAddStoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSuccessMsg("");

    if (!formName || !formEmail || !formAddress) {
      setFormError("All fields except owner association are required.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formEmail)) {
      setFormError("Invalid email format.");
      return;
    }

    if (formAddress.length > 400) {
      setFormError("Address exceeds maximum length of 400 characters.");
      return;
    }

    setIsFormSubmitting(true);
    try {
      const payload = {
        name: formName,
        email: formEmail,
        address: formAddress,
        ownerId: formOwnerId || null,
      };

      const res = await axios.post("/api/admin/stores", payload);
      if (res.data.success) {
        setSuccessMsg(`Store "${res.data.data.name}" added successfully.`);
        setIsModalOpen(false);
        // Reset states
        setFormName("");
        setFormEmail("");
        setFormAddress("");
        setFormOwnerId("");
        fetchStoresAndOwners();
      }
    } catch (err: any) {
      console.error(err);
      const errorsList = err.response?.data?.errors;
      if (errorsList && errorsList.length > 0) {
        setFormError(errorsList[0].message);
      } else {
        setFormError(err.response?.data?.message || "Failed to add store outlet.");
      }
    } finally {
      setIsFormSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Header section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Store className="w-5 h-5 text-blue-600" />
              Store Outlets Directory
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Listings, overall rating feedback, and owner associations of all registered storefront outlets
            </p>
          </div>
          <button
            id="btn-add-store-modal"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            Add Store Outlet
          </button>
        </div>

        {successMsg && (
          <div id="store-success-alert" className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-md text-xs font-semibold">
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div id="store-error-alert" className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* SEARCH & FILTERS CONTROLS */}
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5">
            <Filter className="w-3.5 h-3.5 text-blue-600" />
            Search Outlets Filters
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase font-mono mb-1">Store Name</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="filter-store-name"
                  type="text"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  placeholder="e.g. Premium Electronics"
                  className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:border-slate-850 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase font-mono mb-1">Store Email</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="filter-store-email"
                  type="text"
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                  placeholder="e.g. contact@organic"
                  className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:border-slate-850 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase font-mono mb-1">Store Address</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="filter-store-address"
                  type="text"
                  value={searchAddress}
                  onChange={(e) => setSearchAddress(e.target.value)}
                  placeholder="e.g. Tech Plaza"
                  className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:border-slate-850 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* STORES DATA TABLE */}
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-slate-900/40">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase font-mono">
                    <button onClick={() => toggleSort("name")} className="flex items-center gap-1.5 hover:text-slate-900 focus:outline-none dark:hover:text-white">
                      Store Name
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase font-mono">
                    <button onClick={() => toggleSort("email")} className="flex items-center gap-1.5 hover:text-slate-900 focus:outline-none dark:hover:text-white">
                      Contact Email
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase font-mono">
                    <button onClick={() => toggleSort("address")} className="flex items-center gap-1.5 hover:text-slate-900 focus:outline-none dark:hover:text-white">
                      Outlet Address
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase font-mono">
                    <button onClick={() => toggleSort("overallRating")} className="flex items-center gap-1.5 hover:text-slate-900 focus:outline-none dark:hover:text-white">
                      Overall Rating
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {isLoading ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                      <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin inline-block mr-2"></span>
                      Loading outlets data...
                    </td>
                  </tr>
                ) : stores.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                      No matching store outlets found.
                    </td>
                  </tr>
                ) : (
                  stores.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/30 transition-colors">
                      <td className="px-4 py-2 whitespace-nowrap font-semibold text-slate-900 dark:text-white">
                        {item.name}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-slate-600 dark:text-slate-300">
                        {item.email}
                      </td>
                      <td className="px-4 py-2 max-w-xs truncate text-slate-500 dark:text-slate-400" title={item.address}>
                        {item.address}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
                          <span className="font-bold text-slate-900 dark:text-white">
                            {item.overallRating > 0 ? item.overallRating : "No ratings"}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* MODAL DRAWER - ADD STORE */}
        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full"
              >
                {/* Modal Header */}
                <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/60">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <Store className="w-4 h-4 text-blue-600" />
                    Register New Storefront Node
                  </h3>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="p-1 rounded text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Modal Body / Form */}
                <form onSubmit={handleAddStoreSubmit} className="p-5 space-y-3.5">
                  {formError && (
                    <div className="p-2.5 bg-red-50 border border-red-200 text-red-600 rounded-md text-xs font-medium flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* Store Name */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Store Name</label>
                    <input
                      id="form-store-name"
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="block w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                      placeholder="e.g. Fresh Grocery Mart"
                    />
                  </div>

                  {/* Store Email */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Contact Email Address</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                        <Mail className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        id="form-store-email"
                        type="email"
                        required
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                        placeholder="store@example.com"
                      />
                    </div>
                  </div>

                  {/* Store Address */}
                  <div>
                    <div className="flex justify-between items-center">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Store Address</label>
                      <span className="text-[9px] font-mono text-slate-400">{formAddress.length}/400 max</span>
                    </div>
                    <div className="relative mt-1">
                      <div className="absolute inset-y-0 left-0 pl-2.5 pt-2 flex items-start pointer-events-none">
                        <MapPin className="h-4 w-4 text-slate-400" />
                      </div>
                      <textarea
                        id="form-store-address"
                        rows={3}
                        required
                        value={formAddress}
                        onChange={(e) => setFormAddress(e.target.value)}
                        className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                        placeholder="Mailing address"
                      />
                    </div>
                  </div>

                  {/* Store Owner Selection */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Associate Store Owner (Optional)</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                        <UserIcon className="h-4 w-4 text-slate-400" />
                      </div>
                      <select
                        id="form-store-owner"
                        value={formOwnerId}
                        onChange={(e) => setFormOwnerId(e.target.value)}
                        className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white appearance-none cursor-pointer"
                      >
                        <option value="">-- No Association (Unassigned) --</option>
                        {owners.map((owner) => (
                          <option key={owner.id} value={owner.id}>
                            {owner.name} ({owner.email})
                          </option>
                        ))}
                      </select>
                    </div>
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
                      id="btn-submit-add-store"
                      type="submit"
                      disabled={isFormSubmitting}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-[11px] font-semibold cursor-pointer transition-colors"
                    >
                      {isFormSubmitting ? "Creating..." : "Add Store"}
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
