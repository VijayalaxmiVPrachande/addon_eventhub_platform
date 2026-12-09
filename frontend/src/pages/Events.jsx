import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import StatusBadge from "../components/StatusBadge";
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

    if (loading) return <p className="text-gray-500">Loading events...</p>;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold text-gray-900">Your events</h1>
                <Link to="/events/new"
                    className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700">
                    + Create new event
                </Link>
            </div>

            {error && <div className="rounded-lg bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

            {events.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
                    <p className="text-gray-700 font-medium">You haven't created any events yet</p>
                    <p className="text-sm text-gray-500 mt-1">Create your first event to get started.</p>
                    <Link to="/events/new"
                        className="inline-block mt-4 rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700">
                        Create event
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {events.map((e) => (
                        <div key={e.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                            {e.bannerUrl ? (
                                <img src={imageUrl(e.bannerUrl)} alt="" className="h-36 w-full object-cover" />
                            ) : (
                                <div className="h-36 w-full bg-gradient-to-r from-indigo-100 to-purple-100" />
                            )}
                            <div className="p-4 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <Link to={`/events/${e.id}`} className="font-semibold text-gray-900 hover:text-indigo-600">
                                        {e.name}
                                    </Link>
                                    <StatusBadge status={e.status} takenDown={e.takenDown} />
                                </div>
                                <p className="text-sm text-gray-500">
                                    {formatDate(e.eventDate)} · {formatTime(e.startTime)} – {formatTime(e.endTime)}
                                </p>
                                <p className="text-sm text-gray-500">
                                    {e.mode === "ONLINE" ? "Online" : e.venue} · {e.registrationCount} registrations
                                </p>
                                <div className="flex items-center gap-3 pt-2">
                                    <Link to={`/events/${e.id}`} className="text-sm font-medium text-indigo-600 hover:underline">Manage</Link>
                                    <Link to={`/events/${e.id}/edit`} className="text-sm text-gray-600 hover:text-gray-900">Edit details</Link>
                                    {confirmId === e.id ? (
                                        <span className="text-sm">
                                            Delete this event?{" "}
                                            <button onClick={() => handleDelete(e.id)} className="text-red-600 font-medium">Yes</button>
                                            {" / "}
                                            <button onClick={() => setConfirmId(null)} className="text-gray-600">No</button>
                                        </span>
                                    ) : (
                                        <button onClick={() => setConfirmId(e.id)} className="text-sm text-gray-500 hover:text-red-600">
                                            Delete
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}