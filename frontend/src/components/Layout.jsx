import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { CalendarDays, Globe, LayoutDashboard, LogOut, Menu, ShieldCheck, Sparkles, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { imageUrl } from "../utils/format";

export default function Layout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const linkClass = ({ isActive }) =>
        `inline-flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-xl transition-colors ${
            isActive
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
        }`;

    const navItems = user.role === "ADMIN"
        ? [{ to: "/admin", label: "Admin Panel", Icon: ShieldCheck }]
        : [
            { to: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
            { to: "/events", label: "Events", Icon: CalendarDays },
        ];

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-6">
                        <Link to="/" className="inline-flex items-center gap-2 font-bold text-slate-900">
                            <span className="h-8 w-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                                <Sparkles className="h-4 w-4" />
                            </span>
                            <span className="text-lg tracking-tight">EventHub</span>
                        </Link>

                        <nav className="hidden md:flex items-center gap-1">
                            {navItems.map(({ to, label, Icon }) => (
                                <NavLink key={to} to={to} className={linkClass}>
                                    <Icon className="h-4 w-4" />
                                    {label}
                                </NavLink>
                            ))}
                        </nav>
                    </div>

                    <div className="hidden md:flex items-center gap-3">
                        <Link
                            to="/"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                            <Globe className="h-3.5 w-3.5" />
                            Public site
                        </Link>

                        <div className="h-5 w-px bg-slate-200" />

                        <div className="flex items-center gap-2.5">
                            {user.logoUrl ? (
                                <img src={imageUrl(user.logoUrl)} alt={user.name} className="h-8 w-8 rounded-full object-cover border border-slate-200" />
                            ) : (
                                <div className="h-8 w-8 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-xs flex items-center justify-center">
                                    {user.name?.charAt(0)?.toUpperCase() || "O"}
                                </div>
                            )}
                            <span className="text-sm font-medium text-slate-800 max-w-[160px] truncate">{user.name}</span>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-red-600 px-3 py-1.5 rounded-xl hover:bg-red-50 transition-colors cursor-pointer"
                        >
                            <LogOut className="h-4 w-4" />
                            Logout
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileOpen((v) => !v)}
                        aria-label="Toggle menu"
                        className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
                    >
                        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>

                {mobileOpen && (
                    <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
                        <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                            {user.logoUrl ? (
                                <img src={imageUrl(user.logoUrl)} alt={user.name} className="h-8 w-8 rounded-full object-cover border" />
                            ) : (
                                <div className="h-8 w-8 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-xs flex items-center justify-center">
                                    {user.name?.charAt(0)?.toUpperCase() || "O"}
                                </div>
                            )}
                            <span className="text-sm font-semibold text-slate-900 truncate">{user.name}</span>
                        </div>
                        <nav className="flex flex-col gap-1">
                            {navItems.map(({ to, label, Icon }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    onClick={() => setMobileOpen(false)}
                                    className={linkClass}
                                >
                                    <Icon className="h-4 w-4" />
                                    {label}
                                </NavLink>
                            ))}
                            <Link
                                to="/"
                                onClick={() => setMobileOpen(false)}
                                className="inline-flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                            >
                                <Globe className="h-4 w-4" />
                                Public site
                            </Link>
                        </nav>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="w-full inline-flex items-center gap-2 text-sm font-medium text-red-600 px-3 py-2 rounded-xl hover:bg-red-50"
                        >
                            <LogOut className="h-4 w-4" />
                            Logout
                        </button>
                    </div>
                )}
            </header>

            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
                <Outlet />
            </main>
        </div>
    );
}
