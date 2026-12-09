import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { imageUrl } from "../utils/format";

export default function Layout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const linkClass = ({ isActive }) =>
        `text-sm font-medium px-3 py-1.5 rounded-lg ${isActive ? "bg-indigo-50 text-indigo-700" : "text-gray-600 hover:text-gray-900"
        }`;

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white shadow-sm">
                <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            {user.logoUrl && (
                                <img src={imageUrl(user.logoUrl)} alt="Logo" className="h-9 w-9 rounded-lg object-cover" />
                            )}
                            <span className="font-semibold text-gray-900">{user.name}</span>
                        </div>
                        <nav className="flex gap-1">
                            {user.role === "ADMIN" ? (
                                <NavLink to="/admin" className={linkClass}>Admin Panel</NavLink>
                            ) : (
                                <>
                                    <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
                                    <NavLink to="/events" className={linkClass}>Events</NavLink>
                                </>
                            )}
                        </nav>
                    </div>
                    <button onClick={handleLogout} className="text-sm text-gray-600 hover:text-red-600">
                        Logout
                    </button>
                </div>
            </header>
            <main className="max-w-6xl mx-auto px-4 py-8">
                <Outlet />
            </main>
        </div>
    );
}