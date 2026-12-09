import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { formatDate, formatTime, imageUrl } from "../utils/format";

export default function PublicHome() {
    const { user } = useAuth();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        api.get("/api/public/events")
            .then((res) => setEvents(res.data))
            .catch(() => setError("Could not load published events"))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white border-b">
                <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
                    <Link to="/" className="text-xl font-bold text-indigo-600">EventHub</Link>
                    <div className="flex items-center gap-3">
                        {user ? (
                            <Link
                                to={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                                className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700"
                            >
                                {user.role === "ADMIN" ? "Admin Panel" : "Organizer Dashboard"}
                            </Link>
                        ) : (
                            <>
                                <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-indigo-600">
                                    Organizer Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700"
                                >
                                    Host an Event
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 py-10 space-y-8">
                <div className="text-center max-w-2xl mx-auto space-y-2">
                    <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">Discover Upcoming Events</h1>
                    <p className="text-gray-600 text-sm sm:text-base">
                        Browse published events, view schedules and speakers, and book your free pass in seconds.
                    </p>
                </div>

                {error && <div className="rounded-lg bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

                {loading ? (
                    <p className="text-center text-gray-500">Loading events...</p>
                ) : events.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-sm p-10 text-center space-y-2">
                        <p className="font-medium text-gray-800">No published events yet</p>
                        <p className="text-sm text-gray-500">Organizations can sign up and publish their first event.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {events.map((e) => (
                            <Link
                                key={e.id}
                                to={`/event/${e.slug}`}
                                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition flex flex-col"
                            >
                                {e.bannerUrl ? (
                                    <img src={imageUrl(e.bannerUrl)} alt={e.name} className="h-44 w-full object-cover" />
                                ) : (
                                    <div className="h-44 w-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-end p-4">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-white/90">
                                            {e.category}
                                        </span>
                                    </div>
                                )}
                                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                                    <div className="space-y-1.5">
                                        <p className="text-xs font-medium text-indigo-600">{e.organizationName}</p>
                                        <h2 className="text-lg font-bold text-gray-900">{e.name}</h2>
                                        {e.tagline && <p className="text-sm text-gray-600 line-clamp-2">{e.tagline}</p>}
                                    </div>
                                    <div className="pt-2 border-t text-xs text-gray-500 space-y-1">
                                        <p>{formatDate(e.eventDate)} · {formatTime(e.startTime)} – {formatTime(e.endTime)}</p>
                                        <p className="truncate">{e.mode === "ONLINE" ? "Online Event" : e.venue}</p>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
