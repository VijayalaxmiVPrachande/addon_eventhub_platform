import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import StatusBadge from "../components/StatusBadge";
import EventForm from "./EventForm";
import TicketsTab from "../components/workspace/TicketsTab";
import FormBuilderTab from "../components/workspace/FormBuilderTab";
import LandingPageTab from "../components/workspace/LandingPageTab";
import ParticipantsTab from "../components/workspace/ParticipantsTab";
import { formatDate, formatTime } from "../utils/format";

const TABS = [
    { id: "overview", label: "Overview" },
    { id: "details", label: "Details" },
    { id: "tickets", label: "Tickets & limits" },
    { id: "form", label: "Registration form" },
    { id: "landing", label: "Landing page" },
    { id: "participants", label: "Participants" },
];

export default function EventWorkspace() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = TABS.some((t) => t.id === searchParams.get("tab")) ? searchParams.get("tab") : "overview";

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [notice, setNotice] = useState("");
    const [confirmCancel, setConfirmCancel] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const loadEvent = useCallback(() => {
        setLoading(true);
        api.get(`/api/events/${id}`)
            .then((res) => {
                setEvent(res.data);
                setError("");
            })
            .catch((err) => setError(err.response?.data?.message || "Could not load event"))
            .finally(() => setLoading(false));
    }, [id]);

    useEffect(() => {
        loadEvent();
        const onFocus = () => loadEvent();
        window.addEventListener("focus", onFocus);
        return () => window.removeEventListener("focus", onFocus);
    }, [loadEvent]);

    const setTab = (tabId) => {
        setSearchParams({ tab: tabId });
        if (tabId === "overview") loadEvent();
    };

    const copyPublicLink = async () => {
        if (!event) return;
        const url = `${window.location.origin}/event/${event.slug}`;
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    const runAction = async (fn, successMsg) => {
        setError("");
        setNotice("");
        setActionLoading(true);
        try {
            const res = await fn();
            setEvent(res.data);
            setNotice(successMsg);
            setConfirmCancel(false);
        } catch (err) {
            setError(err.response?.data?.message || "Action failed");
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await api.delete(`/api/events/${id}`);
            navigate("/events");
        } catch (err) {
            setError(err.response?.data?.message || "Could not delete event");
            setDeleting(false);
        }
    };

    if (loading && !event) return <p className="text-gray-500">Loading event workspace...</p>;
    if (error && !event) {
        return (
            <div className="space-y-4">
                <div className="rounded-lg bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>
                <Link to="/events" className="text-sm text-indigo-600 hover:underline">← Back to events</Link>
            </div>
        );
    }

    const publicPath = `/event/${event.slug}`;

    return (
        <div className="space-y-6">
            <div className="space-y-3">
                <Link to="/events" className="inline-block text-sm text-gray-500 hover:text-gray-900">
                    ← Back to events
                </Link>

                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-bold text-gray-900">{event.name}</h1>
                            <StatusBadge status={event.status} takenDown={event.takenDown} />
                        </div>
                        <p className="text-sm text-gray-500">
                            {formatDate(event.eventDate)} · {formatTime(event.startTime)} – {formatTime(event.endTime)} ·{" "}
                            {event.mode === "ONLINE" ? "Online" : event.venue}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600">
                            <span className="truncate max-w-[200px] sm:max-w-xs">{publicPath}</span>
                            <button
                                type="button"
                                onClick={copyPublicLink}
                                className="ml-2 font-medium text-indigo-600 hover:underline shrink-0"
                            >
                                {copied ? "Copied!" : "Copy"}
                            </button>
                        </div>
                        {event.status === "PUBLISHED" && !event.takenDown && (
                            <Link
                                to={publicPath}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                            >
                                Open public page ↗
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {event.takenDown && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    <span className="font-semibold">This event was taken down by an administrator.</span>{" "}
                    {event.takedownReason && <>Reason: {event.takedownReason}</>}
                </div>
            )}

            {error && <div className="rounded-lg bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}
            {notice && <div className="rounded-lg bg-green-50 text-green-700 px-4 py-3 text-sm">{notice}</div>}

            <nav className="flex gap-1 overflow-x-auto border-b border-gray-200">
                {TABS.map((t) => (
                    <button
                        key={t.id}
                        type="button"
                        onClick={() => setTab(t.id)}
                        className={`whitespace-nowrap px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                            activeTab === t.id
                                ? "border-indigo-600 text-indigo-600"
                                : "border-transparent text-gray-600 hover:text-gray-900"
                        }`}
                    >
                        {t.label}
                    </button>
                ))}
            </nav>

            {activeTab === "overview" && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white rounded-2xl shadow-sm p-5">
                            <p className="text-sm text-gray-500">Total registrations</p>
                            <p className="text-3xl font-bold text-gray-900 mt-1">{event.registrationCount}</p>
                        </div>
                        <div className="bg-white rounded-2xl shadow-sm p-5">
                            <p className="text-sm text-gray-500">Category</p>
                            <p className="text-lg font-semibold text-gray-900 mt-1">{event.category}</p>
                        </div>
                        <div className="bg-white rounded-2xl shadow-sm p-5">
                            <p className="text-sm text-gray-500">Organizer</p>
                            <p className="text-lg font-semibold text-gray-900 mt-1 truncate">{event.organizerName}</p>
                        </div>
                    </div>

                    <section className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
                        <h2 className="text-lg font-semibold text-gray-900">Quick setup</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <button
                                type="button"
                                onClick={() => setTab("tickets")}
                                className="rounded-xl border border-gray-200 p-4 text-left hover:border-indigo-300 hover:bg-indigo-50/40"
                            >
                                <p className="font-medium text-gray-900">1. Tickets & limits</p>
                                <p className="text-xs text-gray-500 mt-1">Set capacity, dates, and ticket types.</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => setTab("form")}
                                className="rounded-xl border border-gray-200 p-4 text-left hover:border-indigo-300 hover:bg-indigo-50/40"
                            >
                                <p className="font-medium text-gray-900">2. Registration form</p>
                                <p className="text-xs text-gray-500 mt-1">Choose what participant details to collect.</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => setTab("landing")}
                                className="rounded-xl border border-gray-200 p-4 text-left hover:border-indigo-300 hover:bg-indigo-50/40"
                            >
                                <p className="font-medium text-gray-900">3. Landing page</p>
                                <p className="text-xs text-gray-500 mt-1">Customize sections, theme, and preview.</p>
                            </button>
                        </div>
                    </section>

                    <section className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
                        <h2 className="text-lg font-semibold text-gray-900">Publishing &amp; registration controls</h2>
                        <div className="flex flex-wrap items-center gap-3">
                            {(event.status === "DRAFT" || event.status === "UNPUBLISHED") && !event.takenDown && (
                                <button
                                    type="button"
                                    disabled={actionLoading}
                                    onClick={() => runAction(() => api.post(`/api/events/${id}/publish`), "Event published! Your public page is now live.")}
                                    className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-60"
                                >
                                    Publish event
                                </button>
                            )}
                            {event.status === "PUBLISHED" && (
                                <button
                                    type="button"
                                    disabled={actionLoading}
                                    onClick={() => runAction(() => api.post(`/api/events/${id}/unpublish`), "Event unpublished. Public link now returns 404.")}
                                    className="rounded-lg border border-gray-300 text-gray-700 px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-60"
                                >
                                    Unpublish
                                </button>
                            )}
                            {event.status !== "CANCELLED" && (
                                <button
                                    type="button"
                                    disabled={actionLoading}
                                    onClick={() =>
                                        runAction(
                                            () => api.patch(`/api/events/${id}/registration-closed`, { closed: !event.registrationClosed }),
                                            event.registrationClosed ? "Registrations reopened." : "Registrations closed."
                                        )
                                    }
                                    className="rounded-lg border border-gray-300 text-gray-700 px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-60"
                                >
                                    {event.registrationClosed ? "Reopen registrations" : "Close registrations"}
                                </button>
                            )}
                            {event.status !== "CANCELLED" && (
                                confirmCancel ? (
                                    <div className="flex items-center gap-2 text-sm">
                                        <span className="text-amber-800 font-medium">Cancel this event?</span>
                                        <button
                                            type="button"
                                            disabled={actionLoading}
                                            onClick={() => runAction(() => api.post(`/api/events/${id}/cancel`), "Event marked as cancelled.")}
                                            className="rounded-lg bg-amber-600 text-white px-3 py-1.5 font-medium hover:bg-amber-700"
                                        >
                                            Yes, cancel
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setConfirmCancel(false)}
                                            className="rounded-lg border px-3 py-1.5 text-gray-600 hover:bg-gray-50"
                                        >
                                            No
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setConfirmCancel(true)}
                                        className="rounded-lg border border-amber-200 text-amber-700 px-4 py-2 text-sm font-medium hover:bg-amber-50"
                                    >
                                        Cancel event
                                    </button>
                                )
                            )}
                        </div>
                    </section>

                    <section className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
                        <h2 className="text-lg font-semibold text-gray-900">Danger zone</h2>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-gray-600">
                                Permanently delete this event and all of its tickets, form fields, and registrations.
                            </p>
                            {confirmDelete ? (
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="text-red-700 font-medium">Confirm delete?</span>
                                    <button
                                        type="button"
                                        disabled={deleting}
                                        onClick={handleDelete}
                                        className="rounded-lg bg-red-600 text-white px-3 py-1.5 font-medium hover:bg-red-700 disabled:opacity-60"
                                    >
                                        {deleting ? "Deleting..." : "Yes, delete"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setConfirmDelete(false)}
                                        className="rounded-lg border px-3 py-1.5 text-gray-600 hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setConfirmDelete(true)}
                                    className="rounded-lg border border-red-200 text-red-600 px-4 py-2 text-sm font-medium hover:bg-red-50"
                                >
                                    Delete event
                                </button>
                            )}
                        </div>
                    </section>
                </div>
            )}

            {activeTab === "details" && (
                <EventForm
                    embeddedId={event.id}
                    onSaved={() => {
                        loadEvent();
                        setTab("overview");
                    }}
                />
            )}

            {activeTab === "tickets" && <TicketsTab eventId={event.id} />}
            {activeTab === "form" && <FormBuilderTab eventId={event.id} />}
            {activeTab === "landing" && <LandingPageTab eventId={event.id} />}
            {activeTab === "participants" && <ParticipantsTab eventId={event.id} />}
        </div>
    );
}
