import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Login } from "./pages/Login";
import { Signup } from "./pages/Signup";
import { Profile } from "./pages/Profile";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { UserManagement } from "./pages/admin/UserManagement";
import { StoreManagement } from "./pages/admin/StoreManagement";
import { UserDetail } from "./pages/admin/UserDetail";
import { OwnerDashboard } from "./pages/owner/OwnerDashboard";
import { StoreListing } from "./pages/user/StoreListing";

// Helper component to redirect authenticated users based on their role
function HomeRedirect() {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case "admin":
      return <Navigate to="/admin" replace />;
    case "store_owner":
      return <Navigate to="/owner" replace />;
    case "user":
      return <Navigate to="/stores" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected Common Routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={["admin", "store_owner", "user"]}>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Protected Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <UserManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users/:userId"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <UserDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/stores"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <StoreManagement />
              </ProtectedRoute>
            }
          />

          {/* Protected Store Owner Routes */}
          <Route
            path="/owner"
            element={
              <ProtectedRoute allowedRoles={["store_owner"]}>
                <OwnerDashboard />
              </ProtectedRoute>
            }
          />

          {/* Protected Normal User Routes */}
          <Route
            path="/stores"
            element={
              <ProtectedRoute allowedRoles={["user"]}>
                <StoreListing />
              </ProtectedRoute>
            }
          />

          {/* Index Redirect Guard */}
          <Route path="/" element={<HomeRedirect />} />

          {/* Fallback Catch-all redirects back home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
