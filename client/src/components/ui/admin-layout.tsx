import { useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
    FaTachometerAlt,
    FaCalendarAlt,
    FaTv,
    FaNewspaper,
    FaSignOutAlt,
    FaBars,
    FaTimes,
    FaExternalLinkAlt,
} from "react-icons/fa";
import { GoDotFill } from "react-icons/go";
import Logo from "@/assets/logo/logo.png";
import api from "@/lib/api";
import useAuthStore from "@/store/AuthStore";
import { toast } from "react-toastify";

const adminNavItems = [
    { label: "Dashboard", to: "/admin/dashboard", icon: FaTachometerAlt, end: true },
    { label: "Events Calendar", to: "/admin/events", icon: FaCalendarAlt },
    { label: "EIEV TV / Streams", to: "/admin/tv", icon: FaTv },
    { label: "News & Articles", to: "/admin/news", icon: FaNewspaper },
];

interface AdminLayoutProps {
    children?: ReactNode;
}

export default function AdminLayout({children}:AdminLayoutProps) {
    const navigate = useNavigate();
    const logout = useAuthStore(state=>state.logout)
    const user = useAuthStore(state=>state.user)
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = async () => {
        try {
            const res = await api.post("logout");
            if (res.status === 200) {
                toast.success("Logout successfully");
            }
        } catch {
            toast.error("Logout failed, clearing session");
        } finally {
            logout();
            setSidebarOpen(false);
            navigate("/admin-login", { replace: true });
        }
    };

    const getNavClass = ({ isActive }: { isActive: boolean }) =>
        `flex items-center gap-3 px-3.5 py-2.5 rounded-md text-xs font-medium tracking-wide transition-colors border-l-2 ${
            isActive
                ? "bg-[#121722] text-white border-[#22D3EE]"
                : "text-[#8B95A5] border-transparent hover:text-white hover:bg-white/[0.04]"
        }`;

    return (
        <div className="min-h-screen bg-[#0B0E14] text-[#F3F4F6] flex">
            {sidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-black/70 lg:hidden"
                />
            )}

            <aside
                className={`fixed lg:sticky top-0 left-0 z-50 h-dvh w-64 bg-[#0E131B] border-r border-[#232A38] flex flex-col overflow-hidden transition-transform duration-200 ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
                }`}
            >
                <div className="h-16 px-5 border-b border-[#232A38] flex items-center justify-between shrink-0">
                    <Link to="/admin" className="flex items-center gap-2.5">
                        <img src={Logo} alt="Logo" className="w-20" />
                        <span className="text-[9px] font-bold tracking-[0.16em] uppercase px-1.5 py-0.5 rounded bg-[#D92B4B]/15 text-[#D92B4B] border border-[#D92B4B]/30">
                            {user?.name}
                        </span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close sidebar"
                        className="lg:hidden text-[#8B95A5] hover:text-white cursor-pointer"
                    >
                        <FaTimes className="w-4 h-4" />
                    </button>
                </div>

                <nav className="flex-1 min-h-0 overflow-y-auto p-3 space-y-1">
                    <p className="px-3.5 pt-2 pb-1.5 text-[9px] font-semibold tracking-[0.18em] uppercase text-[#64748B]">
                        Management
                    </p>
                    {adminNavItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.end}
                                onClick={() => setSidebarOpen(false)}
                                className={getNavClass}
                            >
                                <Icon className="w-3.5 h-3.5 shrink-0" />
                                <span>{item.label}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="p-3 border-t border-[#232A38] space-y-2 shrink-0 bg-[#0E131B]">
                    <div className="flex items-center gap-2.5 px-3 py-2 rounded-md bg-[#121722] border border-[#232A38]">
                        <div className="w-8 h-8 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/40 flex items-center justify-center text-[#22D3EE] text-xs font-bold shrink-0">
                            {user?.name?.[0]?.toUpperCase() ?? "A"}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#F3F4F6] truncate">
                                {user?.name}
                            </p>
                            <p className="text-[10px] text-[#8B95A5] truncate">
                                {user?.email}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-[#0B0E14] hover:bg-[#D92B4B]/15 border border-[#232A38] hover:border-[#D92B4B]/40 text-[#94A3B8] hover:text-[#fca5a5] text-[11px] font-semibold tracking-wider uppercase transition-colors cursor-pointer"
                    >
                        <FaSignOutAlt className="w-3 h-3" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <div className="flex-1 flex flex-col min-w-0">
                <header className="sticky top-0 z-30 h-16 bg-[#0E131B]/95 backdrop-blur border-b border-[#232A38] px-4 md:px-6 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open sidebar"
                            className="lg:hidden border border-[#232A38] p-2 rounded text-[#94A3B8] hover:text-white hover:border-[#22D3EE] cursor-pointer transition-colors"
                        >
                            <FaBars className="w-4 h-4" />
                        </button>
                        <div className="flex items-center gap-2">
                            <GoDotFill size={9} className="text-[#22D3EE]" />
                            <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F3F4F6]">
                                Control Panel
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            to="/"
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-[#121722] border border-[#232A38] hover:border-[#22D3EE] text-[10px] font-semibold tracking-wider uppercase text-[#94A3B8] hover:text-white transition-colors"
                        >
                            <span>View Site</span>
                            <FaExternalLinkAlt className="w-2.5 h-2.5" />
                        </Link>
                    </div>
                </header>

                <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
                    {children ?? <Outlet />}
                </main>
            </div>
        </div>
    );
}