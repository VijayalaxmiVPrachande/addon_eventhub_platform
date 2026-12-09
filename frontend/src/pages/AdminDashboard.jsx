import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import StatusBadge from "../components/StatusBadge";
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

    const loadAll = useCallback(async () => {
        setLoading(true);
        try {
            const orgParams = { size: 50 };
            if (orgSearch.trim()) orgParams.search = orgSearch.trim();
            if (orgActive !== "") orgParams.active = orgActive;

            const evtParams = { size: 50 };
            if (eventStatus) evtParams.status = eventStatus;

            const [sRes, oRes, eRes] = await Promise.all([
                api.get("/api/admin/stats"),
                api.get("/api/admin/organizations", { params: orgParams }),
                api.get("/api/admin/events", { params: evtParams }),
            ]);
            setStats(sRes.data);
            setOrgs(oRes.data.content || []);
            setEvents(eRes.data.content || []);
            setError("");
        } catch (err) {
            setError(err.response?.data?.message || "Could not load admin data");
        } finally {
            setLoading(false);
        }
    }, [orgSearch, orgActive, eventStatus]);

    useEffect(() => {
        loadAll();
    }, [loadAll]);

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

    if (loading && !stats) return <p className="text-gray-500">Loading admin panel...</p>;

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Platform Admin</h1>
                <p className="text-sm text-gray-500">Manage organizations, events, and platform moderation.</p>
            </div>

            {error && <div className="rounded-lg bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}
            {notice && <div className="rounded-lg bg-green-50 text-green-700 px-4 py-3 text-sm">{notice}</div>}

            {stats && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white rounded-2xl shadow-sm p-5">
                        <p className="text-sm text-gray-500">Total organizations</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalOrganizations}</p>
                    </div>
                    <div className="bg-white rounded-2xl shadow-sm p-5">
                        <p className="text-sm text-gray-500">Total events</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalEvents}</p>
                    </div>
                    <div className="bg-white rounded-2xl shadow-sm p-5">
                        <p className="text-sm text-gray-500">Total registrations</p>
                        <p className="text-3xl font-bold text-indigo-600 mt-1">{stats.totalRegistrations}</p>
                    </div>
                </div>
            )}

            <section className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-gray-900">Organizations</h2>
                    <div className="flex flex-wrap gap-2">
                        <input
                            placeholder="Search name or email..."
                            value={orgSearch}
                            onChange={(e) => setOrgSearch(e.target.value)}
                            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
                        />
                        <select
                            value={orgActive}
                            onChange={(e) => setOrgActive(e.target.value)}
                            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
                        >
                            <option value="">All statuses</option>
                            <option value="true">Active</option>
                            <option value="false">Deactivated</option>
                        </select>
                    </div>
                </div>

                {orgs.length === 0 ? (
                    <p className="text-sm text-gray-500">No organizations found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-gray-500 border-b">
                                <tr>
                                    <th className="py-2 pr-4">Name</th>
                                    <th className="py-2 pr-4">Email</th>
                                    <th className="py-2 pr-4">Phone</th>
                                    <th className="py-2 pr-4">Events</th>
                                    <th className="py-2 pr-4">Status</th>
                                    <th className="py-2 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {orgs.map((o) => (
                                    <tr key={o.id}>
                                        <td className="py-3 pr-4 font-medium text-gray-900">{o.name}</td>
                                        <td className="py-3 pr-4 text-gray-600">{o.email}</td>
                                        <td className="py-3 pr-4 text-gray-600">{o.phone}</td>
                                        <td className="py-3 pr-4 text-gray-600">{o.eventCount}</td>
                                        <td className="py-3 pr-4">
                                            <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                                                o.active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"
                                            }`}>
                                                {o.active ? "Active" : "Deactivated"}
                                            </span>
                                        </td>
                                        <td className="py-3 text-right">
                                            <button
                                                type="button"
                                                onClick={() => toggleOrgActive(o)}
                                                className={`text-xs font-medium px-3 py-1 rounded-lg border ${
                                                    o.active
                                                        ? "border-red-200 text-red-600 hover:bg-red-50"
                                                        : "border-green-200 text-green-700 hover:bg-green-50"
                                                }`}
                                            >
                                                {o.active ? "Deactivate" : "Activate"}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-gray-900">All Events</h2>
                    <select
                        value={eventStatus}
                        onChange={(e) => setEventStatus(e.target.value)}
                        className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
                    >
                        <option value="">All statuses</option>
                        <option value="DRAFT">Draft</option>
                        <option value="PUBLISHED">Published</option>
                        <option value="UNPUBLISHED">Unpublished</option>
                        <option value="CANCELLED">Cancelled</option>
                    </select>
                </div>

                {events.length === 0 ? (
                    <p className="text-sm text-gray-500">No events found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-gray-500 border-b">
                                <tr>
                                    <th className="py-2 pr-4">Event</th>
                                    <th className="py-2 pr-4">Organization</th>
                                    <th className="py-2 pr-4">Date</th>
                                    <th className="py-2 pr-4">Registrations</th>
                                    <th className="py-2 pr-4">Status</th>
                                    <th className="py-2 text-right">Moderation</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {events.map((ev) => (
                                    <tr key={ev.id}>
                                        <td className="py-3 pr-4">
                                            <p className="font-medium text-gray-900">{ev.name}</p>
                                            {ev.takenDown && ev.takedownReason && (
                                                <p className="text-xs text-red-600 mt-0.5">Reason: {ev.takedownReason}</p>
                                            )}
                                        </td>
                                        <td className="py-3 pr-4 text-gray-600">{ev.organizationName}</td>
                                        <td className="py-3 pr-4 text-gray-600">{formatDate(ev.eventDate)}</td>
                                        <td className="py-3 pr-4 text-gray-600">{ev.registrationCount}</td>
                                        <td className="py-3 pr-4">
                                            <StatusBadge status={ev.status} takenDown={ev.takenDown} />
                                        </td>
                                        <td className="py-3 text-right">
                                            {ev.takenDown ? (
                                                <button
                                                    type="button"
                                                    onClick={() => restoreEvent(ev)}
                                                    className="text-xs font-medium px-3 py-1 rounded-lg border border-green-200 text-green-700 hover:bg-green-50"
                                                >
                                                    Restore
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => { setTakedownTarget(ev); setTakedownReason(""); }}
                                                    className="text-xs font-medium px-3 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                                                >
                                                    Take down
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {takedownTarget && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setTakedownTarget(null)}>
                    <form
                        onSubmit={handleTakedownSubmit}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4"
                    >
                        <h3 className="text-lg font-bold text-gray-900">Take down event</h3>
                        <p className="text-sm text-gray-600">
                            Enter a reason for taking down <span className="font-semibold">{takedownTarget.name}</span>.
                            The organizer will see this reason and the public page will return 404.
                        </p>
                        <textarea
                            rows={3}
                            required
                            value={takedownReason}
                            onChange={(e) => setTakedownReason(e.target.value)}
                            placeholder="Policy violation, spam, etc."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setTakedownTarget(null)}
                                className="rounded-lg border px-4 py-2 text-sm text-gray-600"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="rounded-lg bg-red-600 text-white px-4 py-2 text-sm font-medium hover:bg-red-700"
                            >
                                Confirm takedown
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
