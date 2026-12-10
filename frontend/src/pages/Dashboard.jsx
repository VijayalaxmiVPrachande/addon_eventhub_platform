import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Plus, Radio, Users } from "lucide-react";
import api from "../api/axios";
import StatusBadge from "../components/StatusBadge";
import { Alert, Badge, Card, PageHeader, Skeleton, TableSkeleton } from "../components/ui";
import { formatDate, formatDateTime } from "../utils/format";

function StatCard({ label, value, icon: Icon, accent = "indigo" }) {
    const iconBg = accent === "emerald"
        ? "bg-emerald-50 text-emerald-600"
        : accent === "violet"
        ? "bg-violet-50 text-violet-600"
        : "bg-indigo-50 text-indigo-600";

    return (
        <Card className="flex items-center justify-between gap-4">
            <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="text-3xl font-bold tracking-tight text-slate-900 mt-1">{value}</p>
            </div>
            <div className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 ${iconBg}`}>
                <Icon className="h-5 w-5" />
            </div>
        </Card>
    );
}

function EventList({ title, events, emptyText }) {
    return (
        <Card>
            <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-slate-900">{title}</h2>
                <Link to="/events" className="text-xs font-medium text-indigo-600 hover:underline inline-flex items-center gap-1">
                    View all <ArrowRight className="h-3 w-3" />
                </Link>
            </div>
            {events.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">{emptyText}</p>
            ) : (
                <ul className="divide-y divide-slate-100">
                    {events.map((e) => (
                        <li key={e.id} className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                                <Link to={`/events/${e.id}`} className="font-medium text-slate-900 hover:text-indigo-600 truncate block transition-colors">
                                    {e.name}
                                </Link>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    {formatDate(e.eventDate)} · {e.registrationCount} registrations
                                </p>
                            </div>
                            <StatusBadge status={e.status} takenDown={e.takenDown} />
                        </li>
                    ))}
                </ul>
            )}
        </Card>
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

    if (loading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-9 w-48" />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Skeleton className="h-24 rounded-2xl" />
                    <Skeleton className="h-24 rounded-2xl" />
                    <Skeleton className="h-24 rounded-2xl" />
                </div>
                <TableSkeleton rows={4} />
            </div>
        );
    }

    if (error) return <Alert variant="error">{error}</Alert>;

    return (
        <div className="space-y-6">
            <PageHeader
                title="Dashboard"
                subtitle="Overview of your organization's events and registrations."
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard label="Total events" value={data.totalEvents} icon={Calendar} accent="indigo" />
                <StatCard label="Active events" value={data.activeEvents} icon={Radio} accent="emerald" />
                <StatCard label="Total registrations" value={data.totalRegistrations} icon={Users} accent="violet" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <EventList title="Upcoming events" events={data.upcomingEvents} emptyText="No upcoming events yet." />
                <EventList title="Past events" events={data.pastEvents} emptyText="No past events." />
            </div>

            <Card>
                <h2 className="font-semibold text-slate-900 mb-3">Recent registrations</h2>
                {data.recentRegistrations.length === 0 ? (
                    <p className="text-sm text-slate-500 py-4">No registrations yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="py-2.5 pr-4 font-semibold">Name</th>
                                    <th className="py-2.5 pr-4 font-semibold">Email</th>
                                    <th className="py-2.5 pr-4 font-semibold">Event</th>
                                    <th className="py-2.5 pr-4 font-semibold">Registered</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {data.recentRegistrations.map((r) => (
                                    <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                                        <td className="py-3 pr-4 font-medium text-slate-900">{r.name}</td>
                                        <td className="py-3 pr-4 text-slate-600">{r.email}</td>
                                        <td className="py-3 pr-4">
                                            <Badge variant="primary">{r.eventName}</Badge>
                                        </td>
                                        <td className="py-3 pr-4 text-slate-500 text-xs">{formatDateTime(r.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </div>
    );
}
