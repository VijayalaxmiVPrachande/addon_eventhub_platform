import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    Calendar,
    ClipboardList,
    LayoutTemplate,
    MapPin,
    Sparkles,
    Ticket,
    Users,
    Video,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { formatDate, formatTime, imageUrl } from "../utils/format";
import { Alert, Badge, CardGridSkeleton, EmptyState } from "../components/ui";

const FEATURES = [
    { icon: Calendar, title: "Create events", desc: "Launch online or in-person events in minutes with a guided setup." },
    { icon: LayoutTemplate, title: "Build landing pages", desc: "Customize themes, schedules, speakers, and FAQs without code." },
    { icon: ClipboardList, title: "Collect registrations", desc: "Design custom registration forms with instant validation." },
    { icon: Users, title: "Track attendees", desc: "Monitor ticket capacity, QR check-ins, and export CSV reports." },
];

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
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
                    <Link to="/" className="inline-flex items-center gap-2 font-bold text-slate-900">
                        <span className="h-8 w-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                            <Sparkles className="h-4 w-4" />
                        </span>
                        <span className="text-lg tracking-tight">EventHub</span>
                    </Link>

                    <div className="flex items-center gap-2 sm:gap-3">
                        {user ? (
                            <Link
                                to={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700 transition-colors"
                            >
                                {user.role === "ADMIN" ? "Admin Panel" : "Organizer Dashboard"}
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:text-indigo-600 hover:bg-slate-100 transition-colors"
                                >
                                    Organizer Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="rounded-xl bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700 transition-colors shadow-xs"
                                >
                                    Create your event
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <section className="relative overflow-hidden bg-white border-b border-slate-200/80">
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(99,102,241,0.12),_transparent_55%),radial-gradient(circle_at_bottom_left,_rgba(168,85,247,0.08),_transparent_50%)]"
                />
                <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 text-center space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-100 px-3.5 py-1 text-xs font-medium text-indigo-700">
                        <Ticket className="h-3.5 w-3.5" />
                        Free event registration &amp; instant QR passes
                    </div>

                    <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 max-w-3xl mx-auto leading-tight">
                        Discover unforgettable events or launch your own in minutes
                    </h1>
                    <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto">
                        Explore workshops, tech summits, and campus fests—or sign up as an organizer to build custom event pages and track attendees effortlessly.
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <Link
                            to={user ? (user.role === "ADMIN" ? "/admin" : "/events/new") : "/register"}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 text-white px-6 py-3 text-sm font-semibold hover:bg-indigo-700 shadow-sm transition-colors"
                        >
                            Create your event
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        <a
                            href="#events-list"
                            className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-300 text-slate-700 px-6 py-3 text-sm font-semibold hover:bg-slate-50 transition-colors"
                        >
                            Browse events
                        </a>
                    </div>
                </div>
            </section>

            <section className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {FEATURES.map(({ icon: Icon, title, desc }) => (
                        <div key={title} className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2 shadow-2xs">
                            <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                <Icon className="h-5 w-5" />
                            </div>
                            <h2 className="font-semibold text-slate-900 text-sm">{title}</h2>
                            <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            <main id="events-list" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Upcoming &amp; Published Events</h2>
                        <p className="text-sm text-slate-500 mt-1">Pick an event to view its schedule, speakers, and claim your free ticket.</p>
                    </div>
                    {!loading && events.length > 0 && (
                        <Badge variant="primary">{events.length} live {events.length === 1 ? "event" : "events"}</Badge>
                    )}
                </div>

                {error && <Alert variant="error">{error}</Alert>}

                {loading ? (
                    <CardGridSkeleton count={3} />
                ) : events.length === 0 ? (
                    <EmptyState
                        icon={Calendar}
                        title="No published events yet"
                        description="Organizations can sign up, create an event, and publish it to appear here."
                        action={
                            <Link
                                to="/register"
                                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700"
                            >
                                Create your event
                            </Link>
                        }
                    />
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {events.map((e) => (
                            <article
                                key={e.id}
                                className="group bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden hover:shadow-md hover:border-indigo-200 transition-all flex flex-col"
                            >
                                <div className="relative h-44 w-full bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 overflow-hidden">
                                    {e.bannerUrl ? (
                                        <img
                                            src={imageUrl(e.bannerUrl)}
                                            alt={e.name}
                                            onError={(ev) => { ev.currentTarget.style.display = "none"; }}
                                            className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                                        />
                                    ) : (
                                        <div className="h-full w-full flex items-center justify-center text-white/25">
                                            <Sparkles className="h-12 w-12" />
                                        </div>
                                    )}
                                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                                        <span className="rounded-full bg-white/95 backdrop-blur px-2.5 py-0.5 text-xs font-semibold text-slate-800 shadow-2xs">
                                            {e.category}
                                        </span>
                                        <span className="rounded-full bg-slate-900/75 backdrop-blur px-2.5 py-0.5 text-xs font-medium text-white inline-flex items-center gap-1">
                                            {e.mode === "ONLINE" ? <Video className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                                            {e.mode === "ONLINE" ? "Online" : "Offline"}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                    <div className="space-y-1.5">
                                        <p className="text-xs font-semibold text-indigo-600">{e.organizationName}</p>
                                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                                            {e.name}
                                        </h3>
                                        {e.tagline && <p className="text-sm text-slate-600 line-clamp-2">{e.tagline}</p>}
                                    </div>

                                    <div className="space-y-3 pt-3 border-t border-slate-100">
                                        <div className="text-xs text-slate-500 space-y-1">
                                            <p className="flex items-center gap-1.5">
                                                <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                                {formatDate(e.eventDate)} · {formatTime(e.startTime)} – {formatTime(e.endTime)}
                                            </p>
                                            <p className="flex items-center gap-1.5 truncate">
                                                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                                <span className="truncate">{e.mode === "ONLINE" ? "Online Event" : e.venue}</span>
                                            </p>
                                        </div>

                                        <Link
                                            to={`/event/${e.slug}`}
                                            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-50 text-indigo-700 font-semibold text-sm py-2 hover:bg-indigo-600 hover:text-white transition-colors"
                                        >
                                            Register
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </main>

            <footer className="bg-white border-t border-slate-200/80 py-6">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">EventHub — Event Management &amp; Registration Platform</span>
                    <div className="flex items-center gap-4">
                        <Link to="/login" className="hover:text-indigo-600">Organizer Login</Link>
                        <Link to="/register" className="hover:text-indigo-600">Sign Up</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
