import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Plus, Settings2, Sparkles, Trash2, Users, Video } from "lucide-react";
import api from "../api/axios";
import StatusBadge from "../components/StatusBadge";
import { Alert, Button, CardGridSkeleton, EmptyState, PageHeader } from "../components/ui";
import { formatDate, formatTime, imageUrl } from "../utils/format";

export default function Events() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [confirmId, setConfirmId] = useState(null);

    const load = () => {
        api.get("/api/events")
            .then((res) => setEvents(res.data))
            .catch((err) => setError(err.response?.data?.message || "Could not load events"))
            .finally(() => setLoading(false));
    };

    useEffect(load, []);

    const handleDelete = async (id) => {
        try {
            await api.delete(`/api/events/${id}`);
            setConfirmId(null);
            setEvents((prev) => prev.filter((e) => e.id !== id));
        } catch (err) {
            setError(err.response?.data?.message || "Could not delete the event");
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Your events"
                subtitle="Manage event details, landing pages, tickets, and attendees."
                action={
                    <Link
                        to="/events/new"
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 text-white px-4 py-2.5 text-sm font-medium hover:bg-indigo-700 shadow-xs transition-colors"
                    >
                        <Plus className="h-4 w-4" />
                        Create event
                    </Link>
                }
            />

            {error && <Alert variant="error">{error}</Alert>}

            {loading ? (
                <CardGridSkeleton count={4} />
            ) : events.length === 0 ? (
                <EmptyState
                    icon={Calendar}
                    title="You haven't created any events yet"
                    description="Create your first event to configure tickets, a registration form, and a custom landing page."
                    action={
                        <Link
                            to="/events/new"
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700"
                        >
                            <Plus className="h-4 w-4" />
                            Create event
                        </Link>
                    }
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {events.map((e) => (
                        <article
                            key={e.id}
                            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden hover:shadow-md transition-shadow flex flex-col"
                        >
                            <div className="relative h-40 w-full bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600">
                                {e.bannerUrl ? (
                                    <img
                                        src={imageUrl(e.bannerUrl)}
                                        alt={e.name}
                                        onError={(ev) => { ev.currentTarget.style.display = "none"; }}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="h-full w-full flex items-center justify-center text-white/25">
                                        <Sparkles className="h-10 w-10" />
                                    </div>
                                )}
                                <div className="absolute top-3 right-3">
                                    <StatusBadge status={e.status} takenDown={e.takenDown} />
                                </div>
                            </div>

                            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                <div className="space-y-2">
                                    <Link to={`/events/${e.id}`} className="text-lg font-bold text-slate-900 hover:text-indigo-600 transition-colors block">
                                        {e.name}
                                    </Link>
                                    <div className="text-xs text-slate-500 space-y-1">
                                        <p className="flex items-center gap-1.5">
                                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                            {formatDate(e.eventDate)} · {formatTime(e.startTime)} – {formatTime(e.endTime)}
                                        </p>
                                        <p className="flex items-center gap-1.5">
                                            {e.mode === "ONLINE" ? <Video className="h-3.5 w-3.5 text-slate-400" /> : <MapPin className="h-3.5 w-3.5 text-slate-400" />}
                                            <span className="truncate">{e.mode === "ONLINE" ? "Online" : e.venue}</span>
                                        </p>
                                        <p className="flex items-center gap-1.5">
                                            <Users className="h-3.5 w-3.5 text-slate-400" />
                                            {e.registrationCount} registrations
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                                    <div className="flex items-center gap-3">
                                        <Link
                                            to={`/events/${e.id}`}
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 text-indigo-700 px-3 py-1.5 text-xs font-semibold hover:bg-indigo-600 hover:text-white transition-colors"
                                        >
                                            <Settings2 className="h-3.5 w-3.5" />
                                            Manage
                                        </Link>
                                        <Link to={`/events/${e.id}/edit`} className="text-xs font-medium text-slate-600 hover:text-slate-900">
                                            Edit details
                                        </Link>
                                    </div>

                                    {confirmId === e.id ? (
                                        <div className="flex items-center gap-2 text-xs">
                                            <span className="text-red-700 font-medium">Delete?</span>
                                            <Button variant="danger" size="sm" onClick={() => handleDelete(e.id)}>Yes</Button>
                                            <Button variant="ghost" size="sm" onClick={() => setConfirmId(null)}>No</Button>
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setConfirmId(e.id)}
                                            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 cursor-pointer"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Delete
                                        </button>
                                    )}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
