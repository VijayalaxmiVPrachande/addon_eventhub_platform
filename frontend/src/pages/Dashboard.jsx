import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import StatusBadge from "../components/StatusBadge";
import { formatDate, formatDateTime } from "../utils/format";

function StatCard({ label, value }) {
    return (
        <div className="bg-white rounded-2xl shadow-sm p-5">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
    );
}

function EventList({ title, events, emptyText }) {
    return (
        <section className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-3">{title}</h2>
            {events.length === 0 ? (
                <p className="text-sm text-gray-500">{emptyText}</p>
            ) : (
                <ul className="divide-y">
                    {events.map((e) => (
                        <li key={e.id} className="py-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                                <Link to={`/events/${e.id}`} className="font-medium text-gray-900 hover:text-indigo-600 truncate block">
                                    {e.name}
                                </Link>
                                <p className="text-xs text-gray-500">
                                    {formatDate(e.eventDate)} · {e.registrationCount} registrations
                                </p>
                            </div>
                            <StatusBadge status={e.status} takenDown={e.takenDown} />
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

export default function Dashboard() {
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/api/dashboard")
            .then((res) => setData(res.data))
            .catch((err) => setError(err.response?.data?.message || "Could not load the dashboard"))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <p className="text-gray-500">Loading dashboard...</p>;
    if (error) return <div className="rounded-lg bg-red-50 text-red-700 px-4 py-3">{error}</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <Link to="/events/new"
                    className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700">
                    + Create new event
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard label="Total events" value={data.totalEvents} />
                <StatCard label="Active events" value={data.activeEvents} />
                <StatCard label="Total registrations" value={data.totalRegistrations} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <EventList title="Upcoming events" events={data.upcomingEvents} emptyText="No upcoming events yet." />
                <EventList title="Past events" events={data.pastEvents} emptyText="No past events." />
            </div>

            <section className="bg-white rounded-2xl shadow-sm p-5">
                <h2 className="font-semibold text-gray-900 mb-3">Recent registrations</h2>
                {data.recentRegistrations.length === 0 ? (
                    <p className="text-sm text-gray-500">No registrations yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-gray-500">
                                <tr>
                                    <th className="py-2 pr-4">Name</th>
                                    <th className="py-2 pr-4">Email</th>
                                    <th className="py-2 pr-4">Event</th>
                                    <th className="py-2 pr-4">Registered</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {data.recentRegistrations.map((r) => (
                                    <tr key={r.id}>
                                        <td className="py-2 pr-4">{r.name}</td>
                                        <td className="py-2 pr-4">{r.email}</td>
                                        <td className="py-2 pr-4">{r.eventName}</td>
                                        <td className="py-2 pr-4">{formatDateTime(r.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}