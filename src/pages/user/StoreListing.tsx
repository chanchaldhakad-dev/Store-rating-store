import React, { useState, useEffect } from "react";
import axios from "axios";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { 
  Store, 
  Search, 
  Star, 
  MapPin, 
  ShieldCheck, 
  MessageSquare, 
  Heart,
  Sliders,
  Sparkles,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface StoreListingData {
  id: string;
  name: string;
  email: string;
  address: string;
  overallRating: number;
  userSubmittedRating: number | null;
}

export const StoreListing: React.FC = () => {
  const [stores, setStores] = useState<StoreListingData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Search filter states
  const [searchName, setSearchName] = useState("");
  const [searchAddress, setSearchAddress] = useState("");

  // Rating action feedback triggers (to avoid flash, we update local state instantly on click!)
  const [ratingLoadingStoreId, setRatingLoadingStoreId] = useState<string | null>(null);

  const fetchStores = async () => {
    try {
      setIsLoading(true);
      setErrorMsg("");
      const params = {
        searchName,
        searchAddress,
      };
      const res = await axios.get("/api/user/stores", { params });
      if (res.data.success) {
        setStores(res.data.data);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Failed to query store listings directory.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, [searchName, searchAddress]);

  // Submit/Update rating operation
  const handleRatingSubmit = async (storeId: string, ratingValue: number) => {
    try {
      setRatingLoadingStoreId(storeId);
      setErrorMsg("");
      setSuccessMsg("");

      const res = await axios.post("/api/user/rate", {
        storeId,
        rating: ratingValue,
      });

      if (res.data.success) {
        setSuccessMsg(`Your ${ratingValue}-star rating was saved!`);
        // Refresh local store listings data
        await fetchStores();
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || "Failed to save rating. Try again.");
    } finally {
      setRatingLoadingStoreId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-4 max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600" />
              Discover & Rate Stores
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Search your neighborhood, view overall feedback scores, and share your personal shopping satisfaction rating
            </p>
          </div>
        </div>

        {successMsg && (
          <div id="rate-success-toast" className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-md text-xs font-semibold flex items-center gap-2 dark:bg-emerald-950/20 dark:border-emerald-900 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div id="rate-error-toast" className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-xs font-semibold flex items-center gap-2 dark:bg-red-950/20 dark:border-red-900 dark:text-red-400">
            <Info className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* SEARCH & FILTERS SECTION */}
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase font-mono mb-1">Search Store Name</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="search-store-name"
                  type="text"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  placeholder="e.g. Premium Electronics"
                  className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:border-slate-850 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase font-mono mb-1">Search Store Address</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="search-store-address"
                  type="text"
                  value={searchAddress}
                  onChange={(e) => setSearchAddress(e.target.value)}
                  placeholder="e.g. Los Angeles"
                  className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:border-slate-850 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* STORE GRID CARDS */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white dark:bg-slate-900 h-40 rounded-lg border border-slate-200 dark:border-slate-800 animate-pulse"></div>
            ))}
          </div>
        ) : stores.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-8 text-center text-slate-400 space-y-1">
            <Store className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-semibold">No store outlets matched your search filters.</p>
          </div>
        ) : (
          <div id="store-listings-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stores.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 shadow-sm hover:border-blue-200 dark:hover:border-blue-900 transition-all flex flex-col justify-between"
              >
                {/* Header info */}
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-slate-900 dark:text-white font-sans text-sm leading-tight break-words">
                      {item.name}
                    </h4>
                    <span className="p-1.5 bg-blue-50 text-blue-600 dark:bg-slate-800 dark:text-blue-400 rounded shrink-0 border border-blue-100 dark:border-slate-700">
                      <Store className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="line-clamp-2 text-[11px] font-medium leading-relaxed">{item.address}</span>
                  </div>

                  {/* Overall average rating */}
                  <div className="pt-1 flex items-center gap-1.5">
                    <div className="flex items-center gap-0.5 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900 px-1.5 py-0.5 rounded">
                      <Star className="w-3 h-3 text-amber-500 fill-current" />
                      <span className="font-bold text-slate-900 dark:text-white text-[11px]">
                        {item.overallRating > 0 ? item.overallRating : "0.0"}
                      </span>
                    </div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">
                      Overall Average
                    </span>
                  </div>
                </div>

                {/* Rating Interactive Selector */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-bold text-slate-400 uppercase font-mono">
                      {item.userSubmittedRating !== null ? "Your Saved Rating" : "Submit Your Rating"}
                    </span>
                    {item.userSubmittedRating !== null && (
                      <span className="text-[9px] font-bold text-blue-600 bg-blue-50 dark:bg-slate-950/30 px-1.5 py-0.5 rounded border border-blue-100 dark:border-slate-900">
                        Rated {item.userSubmittedRating}★
                      </span>
                    )}
                  </div>

                  {/* 5-star interactive hover array */}
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((starValue) => {
                      const isCurrentRating = item.userSubmittedRating !== null && starValue <= item.userSubmittedRating;
                      return (
                        <button
                          key={starValue}
                          id={`btn-rate-${item.id}-${starValue}`}
                          type="button"
                          disabled={ratingLoadingStoreId !== null}
                          onClick={() => handleRatingSubmit(item.id, starValue)}
                          className="p-0.5 text-slate-200 hover:text-amber-400 hover:scale-110 focus:outline-none transition-all cursor-pointer"
                        >
                          <Star 
                            className={`w-5.5 h-5.5 shrink-0 ${
                              isCurrentRating 
                                ? "text-amber-500 fill-current" 
                                : "text-slate-200 dark:text-slate-700 hover:text-amber-400"
                            }`} 
                          />
                        </button>
                      );
                    })}

                    {ratingLoadingStoreId === item.id && (
                      <span className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin inline-block ml-1.5"></span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
