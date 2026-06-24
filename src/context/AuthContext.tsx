import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

export interface User {
  id: string;
  name: string;
  email: string;
  address: string;
  role: "admin" | "user" | "store_owner";
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string, address: string, role: string) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
    }
    return storedToken;
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Set Authorization Header Helper
  const setAuthHeader = (jwtToken: string | null) => {
    if (jwtToken) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${jwtToken}`;
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  };

  const refreshSession = async () => {
    const storedToken = localStorage.getItem("token");
    if (!storedToken) {
      setUser(null);
      setToken(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setAuthHeader(storedToken);
      const res = await axios.get("/api/auth/me");
      if (res.data.success) {
        setUser(res.data.data.user);
        setToken(storedToken);
      } else {
        throw new Error("Failed to fetch session.");
      }
    } catch (err) {
      console.error("[Session Hydration Error] Logging out...", err);
      localStorage.removeItem("token");
      setUser(null);
      setToken(null);
      setAuthHeader(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshSession();
  }, []);

  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          const isLoginRequest = error.config && error.config.url && error.config.url.endsWith("/api/auth/login");
          if (!isLoginRequest) {
            console.warn("[Auth Interceptor] Received 401. Clearing session.");
            localStorage.removeItem("token");
            setToken(null);
            setUser(null);
            setAuthHeader(null);
          }
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await axios.post("/api/auth/login", { email, password });
      if (res.data.success) {
        const { token: jwtToken, user: loggedUser } = res.data.data;
        localStorage.setItem("token", jwtToken);
        setToken(jwtToken);
        setUser(loggedUser);
        setAuthHeader(jwtToken);
      }
    } catch (error: any) {
      setIsLoading(false);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (name: string, email: string, password: string, address: string, role: string) => {
    setIsLoading(true);
    try {
      const res = await axios.post("/api/auth/signup", { name, email, password, address, role });
      if (res.data.success) {
        const { token: jwtToken, user: registeredUser } = res.data.data;
        localStorage.setItem("token", jwtToken);
        setToken(jwtToken);
        setUser(registeredUser);
        setAuthHeader(jwtToken);
      }
    } catch (error: any) {
      setIsLoading(false);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await axios.post("/api/auth/logout");
    } catch (err) {
      console.error("Logout request failed, cleaning local session anyway", err);
    } finally {
      localStorage.removeItem("token");
      setToken(null);
      setUser(null);
      setAuthHeader(null);
      setIsLoading(false);
    }
  };

  const changePassword = async (oldPassword: string, newPassword: string) => {
    try {
      await axios.post("/api/auth/change-password", { oldPassword, newPassword });
    } catch (error: any) {
      throw error;
    }
  };

  const value = {
    user,
    token,
    isAuthenticated: !!user,
    isLoading,
    login,
    signup,
    logout,
    changePassword,
    refreshSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
