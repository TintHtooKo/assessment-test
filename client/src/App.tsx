
import { Navigate, Outlet, useLocation } from "react-router-dom";
import Header from "./components/nav/Header";
import Footer from "./components/nav/Footer";
import useAuthStore from "./store/AuthStore";
import AdminLayout from "./components/ui/admin-layout";
import { useEffect, useRef } from "react";

const Loader = () => (
  <div className="w-full min-h-screen flex items-center justify-center bg-[#0B0E14] text-white">
    <div className="animate-spin inline-block w-5 h-5 border-[3px] border-current border-t-transparent rounded-full" />
  </div>
);

export const PublicLayout = () => {
  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#F3F4F6] flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export const ProtectedRoute = () => {
  const { isAuthenticated, isInitialized } = useAuthStore();
  const location = useLocation();

  if (!isInitialized) return <Loader />;

  if (!isAuthenticated) {
    return <Navigate to="/admin-login" state={{ from: location }} replace />;
  }

  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
};

export const GuestRoute = () => {
  const { isAuthenticated, isInitialized } = useAuthStore();

  if (!isInitialized) return <Loader />;

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Outlet />;
};

export const PublicRoute = () => {
  const { isAuthenticated, isInitialized } = useAuthStore();

  if (!isInitialized) return <Loader />;

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <PublicLayout />;
};

export default function App() {
  const fetchUser = useAuthStore((state) => state.fetchUser);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;

    initialized.current = true;
    fetchUser();
  }, [fetchUser]);

  return <Outlet />;
}
