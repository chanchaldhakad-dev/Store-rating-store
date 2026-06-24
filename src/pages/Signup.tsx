import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { 
  Star, 
  ShieldAlert, 
  ArrowRight, 
  Check, 
  X, 
  Eye, 
  EyeOff, 
  User as UserIcon, 
  Mail, 
  MapPin, 
  Lock,
  Briefcase
} from "lucide-react";
import { motion } from "motion/react";

export const Signup: React.FC = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user"); // default is user

  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Client-side visual state validation flags
  const [valName, setValName] = useState({ length: false, touched: false });
  const [valEmail, setValEmail] = useState({ valid: false, touched: false });
  const [valAddress, setValAddress] = useState({ valid: false, touched: false });
  const [valPassword, setValPassword] = useState({
    length: false,
    uppercase: false,
    specialChar: false,
    touched: false,
  });

  // Dynamic Validation Watchers
  useEffect(() => {
    if (!name) {
      setValName(prev => ({ ...prev, length: false }));
    } else {
      setValName(prev => ({ ...prev, length: name.length >= 20 && name.length <= 60 }));
    }
  }, [name]);

  useEffect(() => {
    if (!email) {
      setValEmail(prev => ({ ...prev, valid: false }));
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      setValEmail(prev => ({ ...prev, valid: emailRegex.test(email) }));
    }
  }, [email]);

  useEffect(() => {
    if (!address) {
      setValAddress(prev => ({ ...prev, valid: false }));
    } else {
      setValAddress(prev => ({ ...prev, valid: address.length > 0 && address.length <= 400 }));
    }
  }, [address]);

  useEffect(() => {
    if (!password) {
      setValPassword(prev => ({
        ...prev,
        length: false,
        uppercase: false,
        specialChar: false,
      }));
    } else {
      setValPassword(prev => ({
        ...prev,
        length: password.length >= 8 && password.length <= 16,
        uppercase: /[A-Z]/.test(password),
        specialChar: /[^A-Za-z0-9]/.test(password),
      }));
    }
  }, [password]);

  const isFormValid = () => {
    return (
      name.length >= 20 &&
      name.length <= 60 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
      address.length > 0 &&
      address.length <= 400 &&
      password.length >= 8 &&
      password.length <= 16 &&
      /[A-Z]/.test(password) &&
      /[^A-Za-z0-9]/.test(password)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    // Set touched to show errors on submit
    setValName({ length: name.length >= 20 && name.length <= 60, touched: true });
    setValEmail({ valid: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), touched: true });
    setValAddress({ valid: address.length > 0 && address.length <= 400, touched: true });
    setValPassword({
      length: password.length >= 8 && password.length <= 16,
      uppercase: /[A-Z]/.test(password),
      specialChar: /[^A-Za-z0-9]/.test(password),
      touched: true,
    });

    if (!isFormValid()) {
      setErrorMsg("Please satisfy all validation requirements below.");
      return;
    }

    setIsSubmitting(true);
    try {
      await signup(name, email, password, address, role);
      // Redirect based on role
      if (role === "admin") navigate("/admin");
      else if (role === "store_owner") navigate("/owner");
      else navigate("/stores");
    } catch (err: any) {
      console.error(err);
      const errorsList = err.response?.data?.errors;
      if (errorsList && errorsList.length > 0) {
        setErrorMsg(`${errorsList[0].message}`);
      } else {
        setErrorMsg(err.response?.data?.message || "Registration failed. Please check inputs.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-6 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="flex justify-center">
          <div className="p-2.5 bg-blue-600 rounded-lg text-white shadow-md border border-blue-500">
            <Star className="w-6 h-6 fill-current" />
          </div>
        </div>
        <h2 className="mt-4 text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-sans">
          Create Account
        </h2>
        <p className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
          Sign up to explore, rate, and manage stores
        </p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg"
      >
        <div className="bg-white dark:bg-slate-900 py-6 px-4 shadow-sm sm:rounded-lg sm:px-8 border border-slate-200 dark:border-slate-800">
          <form className="space-y-4" onSubmit={handleSubmit}>
            {errorMsg && (
              <div id="signup-error" className="p-2.5 bg-red-50 border border-red-200 text-red-600 rounded-md text-xs font-medium flex items-start gap-2 dark:bg-red-950/20 dark:border-red-900 dark:text-red-400">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Role selection */}
            <div>
              <label htmlFor="role" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                Join System As
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                  <Briefcase className="h-4 w-4 text-slate-400" />
                </div>
                <select
                  id="role"
                  name="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-white appearance-none cursor-pointer font-medium"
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
                <label htmlFor="name" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                  Full Name
                </label>
                <span className={`text-[9px] font-mono font-bold ${name.length < 20 || name.length > 60 ? "text-amber-500" : "text-blue-600"}`}>
                  {name.length}/20-60 chars
                </span>
              </div>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                  <UserIcon className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => setValName(prev => ({ ...prev, touched: true }))}
                  className={`block w-full pl-8 pr-3 py-1.5 border rounded-md bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-xs dark:bg-slate-950 dark:text-white ${
                    valName.touched && !valName.length 
                      ? "border-red-350 dark:border-red-900 focus:ring-red-500" 
                      : "border-slate-200 dark:border-slate-800"
                  }`}
                  placeholder="Enter your registered name"
                />
              </div>
              {valName.touched && !valName.length && (
                <p className="mt-1 text-[11px] text-red-500 font-semibold">
                  Name must be between 20 and 60 characters long.
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                Email Address
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setValEmail(prev => ({ ...prev, touched: true }))}
                  className={`block w-full pl-8 pr-3 py-1.5 border rounded-md bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-xs dark:bg-slate-950 dark:text-white ${
                    valEmail.touched && !valEmail.valid 
                      ? "border-red-350 dark:border-red-900 focus:ring-red-500" 
                      : "border-slate-200 dark:border-slate-800"
                  }`}
                  placeholder="alex@example.com"
                />
              </div>
              {valEmail.touched && !valEmail.valid && (
                <p className="mt-1 text-[11px] text-red-500 font-semibold">
                  Please enter a valid email format.
                </p>
              )}
            </div>

            {/* Address */}
            <div>
              <div className="flex justify-between items-center">
                <label htmlFor="address" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                  Full Address
                </label>
                <span className={`text-[9px] font-mono font-bold ${address.length > 400 ? "text-red-500" : "text-slate-400"}`}>
                  {address.length}/400 max
                </span>
              </div>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-2.5 pt-2 flex items-start pointer-events-none">
                  <MapPin className="h-4 w-4 text-slate-400" />
                </div>
                <textarea
                  id="address"
                  name="address"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  onBlur={() => setValAddress(prev => ({ ...prev, touched: true }))}
                  className={`block w-full pl-8 pr-3 py-1.5 border rounded-md bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-xs dark:bg-slate-950 dark:text-white ${
                    valAddress.touched && !valAddress.valid 
                      ? "border-red-350 dark:border-red-900 focus:ring-red-500" 
                      : "border-slate-200 dark:border-slate-800"
                  }`}
                  placeholder="Enter complete mailing address"
                />
              </div>
              {valAddress.touched && !valAddress.valid && (
                <p className="mt-1 text-[11px] text-red-500 font-semibold">
                  Address is required and cannot exceed 400 characters.
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                Create Password
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setValPassword(prev => ({ ...prev, touched: true }))}
                  className="block w-full pl-8 pr-8 py-1.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  placeholder="Password123!"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Password Visual Checklist */}
              <div className="mt-2.5 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-md border border-slate-150 dark:border-slate-850 space-y-1 text-[11px]">
                <p className="font-bold text-[9px] text-slate-400 uppercase font-mono tracking-wider">
                  Password Requirements:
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
                    At least one special character (e.g., !, @, #, $, %)
                  </span>
                </div>
              </div>
            </div>

            <div>
              <button
                id="btn-signup"
                type="submit"
                disabled={isSubmitting}
                className="w-full flex justify-center items-center gap-1.5 py-2 px-4 border border-transparent rounded-md shadow-sm text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all cursor-pointer"
              >
                {isSubmitting ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    Sign Up Account
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-5 border-t border-slate-100 dark:border-slate-800 pt-5 text-center">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Already have an account?{" "}
              <Link id="link-to-login" to="/login" className="font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-400">
                Log in instead
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
