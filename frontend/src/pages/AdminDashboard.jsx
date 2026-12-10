import { useEffect, useState } from "react";
import { Building2, Calendar, Search, Users } from "lucide-react";
import api from "../api/axios";
import StatusBadge from "../components/StatusBadge";
import { Alert, Badge, Button, Card, PageHeader, Skeleton, TableSkeleton } from "../components/ui";
import { formatDate } from "../utils/format";

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [orgs, setOrgs] = useState([]);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const [orgSearch, setOrgSearch] = useState("");
    const [orgActive, setOrgActive] = useState("");
    const [eventStatus, setEventStatus] = useState("");

    const [takedownTarget, setTakedownTarget] = useState(null);
    const [takedownReason, setTakedownReason] = useState("");

    useEffect(() => {
        const orgParams = { size: 50 };
        if (orgSearch.trim()) orgParams.search = orgSearch.trim();
        if (orgActive !== "") orgParams.active = orgActive;

        const evtParams = { size: 50 };
        if (eventStatus) evtParams.status = eventStatus;

        Promise.all([
            api.get("/api/admin/stats"),
            api.get("/api/admin/organizations", { params: orgParams }),
            api.get("/api/admin/events", { params: evtParams }),
        ])
            .then(([sRes, oRes, eRes]) => {
                setStats(sRes.data);
                setOrgs(oRes.data.content || []);
                setEvents(eRes.data.content || []);
                setError("");
            })
            .catch((err) => setError(err.response?.data?.message || "Could not load admin data"))
            .finally(() => setLoading(false));
    }, [orgSearch, orgActive, eventStatus]);

    const toggleOrgActive = async (org) => {
        setError("");
        setNotice("");
        try {
            const res = await api.patch(`/api/admin/organizations/${org.id}/active`, { active: !org.active });
            setOrgs((prev) => prev.map((o) => (o.id === org.id ? res.data : o)));
            setNotice(`${org.name} ${res.data.active ? "activated" : "deactivated"}.`);
        } catch (err) {
            setError(err.response?.data?.message || "Could not update organization status");
        }
    };

    const handleTakedownSubmit = async (e) => {
        e.preventDefault();
        if (!takedownTarget) return;
        setError("");
        setNotice("");
        try {
            const res = await api.patch(`/api/admin/events/${takedownTarget.id}/takedown`, {
                takedown: true,
                reason: takedownReason,
            });
            setEvents((prev) => prev.map((ev) => (ev.id === takedownTarget.id ? res.data : ev)));
            setTakedownTarget(null);
            setTakedownReason("");
            setNotice(`Event "${res.data.name}" taken down.`);
        } catch (err) {
            setError(err.response?.data?.message || "Could not take down event");
        }
    };

    const restoreEvent = async (ev) => {
        setError("");
        setNotice("");
        try {
            const res = await api.patch(`/api/admin/events/${ev.id}/takedown`, {
                takedown: false,
                reason: "",
            });
            setEvents((prev) => prev.map((item) => (item.id === ev.id ? res.data : item)));
            setNotice(`Event "${ev.name}" restored.`);
        } catch (err) {
            setError(err.response?.data?.message || "Could not restore event");
        }
    };

    if (loading && !stats) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-9 w-56" />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Skeleton className="h-24 rounded-2xl" />
                    <Skeleton className="h-24 rounded-2xl" />
                    <Skeleton className="h-24 rounded-2xl" />
                </div>
                <TableSkeleton rows={5} />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <PageHeader
                title="Platform Admin"
                subtitle="Manage organizations, events, and platform moderation."
            />

            {error && <Alert variant="error">{error}</Alert>}
            {notice && <Alert variant="success">{notice}</Alert>}

            {stats && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Card className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium text-slate-500">Total organizations</p>
                            <p className="text-3xl font-bold text-slate-900 mt-1">{stats.totalOrganizations}</p>
                        </div>
                        <div className="h-11 w-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                            <Building2 className="h-5 w-5" />
                        </div>
                    </Card>
                    <Card className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium text-slate-500">Total events</p>
                            <p className="text-3xl font-bold text-slate-900 mt-1">{stats.totalEvents}</p>
                        </div>
                        <div className="h-11 w-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <Calendar className="h-5 w-5" />
                        </div>
                    </Card>
                    <Card className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium text-slate-500">Total registrations</p>
                            <p className="text-3xl font-bold text-indigo-600 mt-1">{stats.totalRegistrations}</p>
                        </div>
                        <div className="h-11 w-11 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center">
                            <Users className="h-5 w-5" />
                        </div>
                    </Card>
                </div>
            )}

            <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-slate-900">Organizations</h2>
                    <div className="flex flex-wrap gap-2">
                        <div className="relative">
                            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                placeholder="Search name or email..."
                                value={orgSearch}
                                onChange={(e) => setOrgSearch(e.target.value)}
                                className="rounded-xl border border-slate-300 pl-9 pr-3 py-1.5 text-sm"
                            />
                        </div>
                        <select
                            value={orgActive}
                            onChange={(e) => setOrgActive(e.target.value)}
                            className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm"
                        >
                            <option value="">All statuses</option>
                            <option value="true">Active</option>
                            <option value="false">Deactivated</option>
                        </select>
                    </div>
                </div>

                {orgs.length === 0 ? (
                    <p className="text-sm text-slate-500 py-4">No organizations found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="py-2.5 pr-4 font-semibold">Name</th>
                                    <th className="py-2.5 pr-4 font-semibold">Email</th>
                                    <th className="py-2.5 pr-4 font-semibold">Phone</th>
                                    <th className="py-2.5 pr-4 font-semibold">Events</th>
                                    <th className="py-2.5 pr-4 font-semibold">Status</th>
                                    <th className="py-2.5 text-right font-semibold">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {orgs.map((o) => (
                                    <tr key={o.id} className="hover:bg-slate-50/70">
                                        <td className="py-3 pr-4 font-medium text-slate-900">{o.name}</td>
                                        <td className="py-3 pr-4 text-slate-600">{o.email}</td>
                                        <td className="py-3 pr-4 text-slate-600">{o.phone}</td>
                                        <td className="py-3 pr-4 text-slate-600">{o.eventCount}</td>
                                        <td className="py-3 pr-4">
                                            <Badge variant={o.active ? "success" : "danger"}>
                                                {o.active ? "Active" : "Deactivated"}
                                            </Badge>
                                        </td>
                                        <td className="py-3 text-right">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant={o.active ? "dangerOutline" : "secondary"}
                                                onClick={() => toggleOrgActive(o)}
                                            >
                                                {o.active ? "Deactivate" : "Activate"}
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-slate-900">All Events</h2>
                    <select
                        value={eventStatus}
                        onChange={(e) => setEventStatus(e.target.value)}
                        className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm"
                    >
                        <option value="">All statuses</option>
                        <option value="DRAFT">Draft</option>
                        <option value="PUBLISHED">Published</option>
                        <option value="UNPUBLISHED">Unpublished</option>
                        <option value="CANCELLED">Cancelled</option>
                    </select>
                </div>

                {events.length === 0 ? (
                    <p className="text-sm text-slate-500 py-4">No events found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="py-2.5 pr-4 font-semibold">Event</th>
                                    <th className="py-2.5 pr-4 font-semibold">Organization</th>
                                    <th className="py-2.5 pr-4 font-semibold">Date</th>
                                    <th className="py-2.5 pr-4 font-semibold">Registrations</th>
                                    <th className="py-2.5 pr-4 font-semibold">Status</th>
                                    <th className="py-2.5 text-right font-semibold">Moderation</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {events.map((ev) => (
                                    <tr key={ev.id} className="hover:bg-slate-50/70">
                                        <td className="py-3 pr-4">
                                            <p className="font-medium text-slate-900">{ev.name}</p>
                                            {ev.takenDown && ev.takedownReason && (
                                                <p className="text-xs text-red-600 mt-0.5">Reason: {ev.takedownReason}</p>
                                            )}
                                        </td>
                                        <td className="py-3 pr-4 text-slate-600">{ev.organizationName}</td>
                                        <td className="py-3 pr-4 text-slate-600">{formatDate(ev.eventDate)}</td>
                                        <td className="py-3 pr-4 text-slate-600">{ev.registrationCount}</td>
                                        <td className="py-3 pr-4">
                                            <StatusBadge status={ev.status} takenDown={ev.takenDown} />
                                        </td>
                                        <td className="py-3 text-right">
                                            {ev.takenDown ? (
                                                <Button type="button" size="sm" variant="secondary" onClick={() => restoreEvent(ev)}>
                                                    Restore
                                                </Button>
                                            ) : (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="dangerOutline"
                                                    onClick={() => { setTakedownTarget(ev); setTakedownReason(""); }}
                                                >
                                                    Take down
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {takedownTarget && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setTakedownTarget(null)}>
                    <form
                        onSubmit={handleTakedownSubmit}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4"
                    >
                        <h3 className="text-lg font-bold text-slate-900">Take down event</h3>
                        <p className="text-sm text-slate-600">
                            Enter a reason for taking down <span className="font-semibold text-slate-900">{takedownTarget.name}</span>.
                            The organizer will see this reason and the public page will return 404.
                        </p>
                        <textarea
                            rows={3}
                            required
                            value={takedownReason}
                            onChange={(e) => setTakedownReason(e.target.value)}
                            placeholder="Policy violation, spam, etc."
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                        />
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="ghost" onClick={() => setTakedownTarget(null)}>
                                Cancel
                            </Button>
                            <Button type="submit" variant="danger">
                                Confirm takedown
                            </Button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
