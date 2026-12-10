import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
    ArrowLeft,
    Calendar,
    Check,
    ClipboardList,
    Copy,
    ExternalLink,
    FileText,
    LayoutDashboard,
    LayoutTemplate,
    MapPin,
    Tag,
    Ticket,
    Trash2,
    UserCheck,
    Users,
    Video,
} from "lucide-react";
import api from "../api/axios";
import StatusBadge from "../components/StatusBadge";
import EventForm from "./EventForm";
import TicketsTab from "../components/workspace/TicketsTab";
import FormBuilderTab from "../components/workspace/FormBuilderTab";
import LandingPageTab from "../components/workspace/LandingPageTab";
import ParticipantsTab from "../components/workspace/ParticipantsTab";
import { Alert, Button, Card, Skeleton } from "../components/ui";
import { formatDate, formatTime } from "../utils/format";

const TABS = [
    { id: "overview", label: "Overview", Icon: LayoutDashboard },
    { id: "details", label: "Details", Icon: FileText },
    { id: "tickets", label: "Tickets & limits", Icon: Ticket },
    { id: "form", label: "Registration form", Icon: ClipboardList },
    { id: "landing", label: "Landing page", Icon: LayoutTemplate },
    { id: "participants", label: "Participants", Icon: Users },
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

    if (loading && !event) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-10 w-80" />
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-48 w-full rounded-2xl" />
            </div>
        );
    }

    if (error && !event) {
        return (
            <div className="space-y-4">
                <Alert variant="error">{error}</Alert>
                <Link to="/events" className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:underline">
                    <ArrowLeft className="h-4 w-4" /> Back to events
                </Link>
            </div>
        );
    }

    const publicPath = `/event/${event.slug}`;

    return (
        <div className="space-y-6">
            <div className="space-y-3">
                <Link to="/events" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600">
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to events
                </Link>

                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">{event.name}</h1>
                            <StatusBadge status={event.status} takenDown={event.takenDown} />
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                                <Calendar className="h-4 w-4 text-slate-400" />
                                {formatDate(event.eventDate)} · {formatTime(event.startTime)} – {formatTime(event.endTime)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                {event.mode === "ONLINE" ? <Video className="h-4 w-4 text-slate-400" /> : <MapPin className="h-4 w-4 text-slate-400" />}
                                {event.mode === "ONLINE" ? "Online" : event.venue}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 shadow-2xs">
                            <span className="truncate max-w-[180px] sm:max-w-xs font-mono">{publicPath}</span>
                            <button
                                type="button"
                                onClick={copyPublicLink}
                                className="ml-2.5 inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 shrink-0 cursor-pointer"
                            >
                                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                                {copied ? "Copied!" : "Copy"}
                            </button>
                        </div>
                        {event.status === "PUBLISHED" && !event.takenDown && (
                            <Link
                                to={publicPath}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
                            >
                                Open public page
                                <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {event.takenDown && (
                <Alert variant="error">
                    <span className="font-semibold">This event was taken down by an administrator.</span>{" "}
                    {event.takedownReason && <>Reason: {event.takedownReason}</>}
                </Alert>
            )}

            {error && <Alert variant="error">{error}</Alert>}
            {notice && <Alert variant="success">{notice}</Alert>}

            <nav className="flex gap-1 overflow-x-auto bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-2xs">
                {TABS.map(({ id: tabId, label, Icon }) => {
                    const active = activeTab === tabId;
                    return (
                        <button
                            key={tabId}
                            type="button"
                            onClick={() => setTab(tabId)}
                            className={`whitespace-nowrap inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                                active
                                    ? "bg-indigo-600 text-white shadow-xs"
                                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                            }`}
                        >
                            <Icon className="h-4 w-4" />
                            {label}
                        </button>
                    );
                })}
            </nav>

            {activeTab === "overview" && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Card className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-sm font-medium text-slate-500">Total registrations</p>
                                <p className="text-3xl font-bold text-slate-900 mt-1">{event.registrationCount}</p>
                            </div>
                            <div className="h-11 w-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                <Users className="h-5 w-5" />
                            </div>
                        </Card>
                        <Card className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-sm font-medium text-slate-500">Category</p>
                                <p className="text-lg font-semibold text-slate-900 mt-1">{event.category}</p>
                            </div>
                            <div className="h-11 w-11 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center">
                                <Tag className="h-5 w-5" />
                            </div>
                        </Card>
                        <Card className="flex items-center justify-between gap-4">
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-500">Organizer</p>
                                <p className="text-lg font-semibold text-slate-900 mt-1 truncate">{event.organizerName}</p>
                            </div>
                            <div className="h-11 w-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                                <UserCheck className="h-5 w-5" />
                            </div>
                        </Card>
                    </div>

                    <Card className="space-y-4">
                        <h2 className="text-lg font-semibold text-slate-900">Quick setup</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <button
                                type="button"
                                onClick={() => setTab("tickets")}
                                className="rounded-xl border border-slate-200 p-4 text-left hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors cursor-pointer"
                            >
                                <p className="font-semibold text-slate-900 text-sm">1. Tickets &amp; limits</p>
                                <p className="text-xs text-slate-500 mt-1">Set capacity, dates, and ticket types.</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => setTab("form")}
                                className="rounded-xl border border-slate-200 p-4 text-left hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors cursor-pointer"
                            >
                                <p className="font-semibold text-slate-900 text-sm">2. Registration form</p>
                                <p className="text-xs text-slate-500 mt-1">Choose what participant details to collect.</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => setTab("landing")}
                                className="rounded-xl border border-slate-200 p-4 text-left hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors cursor-pointer"
                            >
                                <p className="font-semibold text-slate-900 text-sm">3. Landing page</p>
                                <p className="text-xs text-slate-500 mt-1">Customize sections, theme, and preview.</p>
                            </button>
                        </div>
                    </Card>

                    <Card className="space-y-4">
                        <h2 className="text-lg font-semibold text-slate-900">Publishing &amp; registration controls</h2>
                        <div className="flex flex-wrap items-center gap-3">
                            {(event.status === "DRAFT" || event.status === "UNPUBLISHED") && !event.takenDown && (
                                <Button
                                    type="button"
                                    loading={actionLoading}
                                    onClick={() => runAction(() => api.post(`/api/events/${id}/publish`), "Event published! Your public page is now live.")}
                                >
                                    Publish event
                                </Button>
                            )}
                            {event.status === "PUBLISHED" && (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    loading={actionLoading}
                                    onClick={() => runAction(() => api.post(`/api/events/${id}/unpublish`), "Event unpublished. Public link now returns 404.")}
                                >
                                    Unpublish
                                </Button>
                            )}
                            {event.status !== "CANCELLED" && (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    loading={actionLoading}
                                    onClick={() =>
                                        runAction(
                                            () => api.patch(`/api/events/${id}/registration-closed`, { closed: !event.registrationClosed }),
                                            event.registrationClosed ? "Registrations reopened." : "Registrations closed."
                                        )
                                    }
                                >
                                    {event.registrationClosed ? "Reopen registrations" : "Close registrations"}
                                </Button>
                            )}
                            {event.status !== "CANCELLED" && (
                                confirmCancel ? (
                                    <div className="flex items-center gap-2 text-sm">
                                        <span className="text-amber-800 font-medium">Cancel this event?</span>
                                        <Button
                                            type="button"
                                            size="sm"
                                            loading={actionLoading}
                                            onClick={() => runAction(() => api.post(`/api/events/${id}/cancel`), "Event marked as cancelled.")}
                                            className="bg-amber-600 hover:bg-amber-700"
                                        >
                                            Yes, cancel
                                        </Button>
                                        <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmCancel(false)}>
                                            No
                                        </Button>
                                    </div>
                                ) : (
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => setConfirmCancel(true)}
                                        className="border-amber-200 text-amber-700 hover:bg-amber-50"
                                    >
                                        Cancel event
                                    </Button>
                                )
                            )}
                        </div>
                    </Card>

                    <Card className="space-y-4 border-red-200/70">
                        <h2 className="text-lg font-semibold text-slate-900">Danger zone</h2>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-slate-600">
                                Permanently delete this event and all of its tickets, form fields, and registrations.
                            </p>
                            {confirmDelete ? (
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="text-red-700 font-medium">Confirm delete?</span>
                                    <Button type="button" variant="danger" size="sm" loading={deleting} onClick={handleDelete}>
                                        {deleting ? "Deleting..." : "Yes, delete"}
                                    </Button>
                                    <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                                        Cancel
                                    </Button>
                                </div>
                            ) : (
                                <Button type="button" variant="dangerOutline" onClick={() => setConfirmDelete(true)}>
                                    <Trash2 className="h-4 w-4" />
                                    Delete event
                                </Button>
                            )}
                        </div>
                    </Card>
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
