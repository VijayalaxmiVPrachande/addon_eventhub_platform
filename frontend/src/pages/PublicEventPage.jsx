import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Ticket } from "lucide-react";
import api from "../api/axios";
import PublicEventRenderer from "../components/PublicEventRenderer";
import { Alert, Badge, Button, Card, Skeleton } from "../components/ui";

const STATE_MESSAGES = {
    CANCELLED: { title: "Event cancelled", body: "This event has been cancelled by the organizer." },
    CLOSED: { title: "Registrations closed", body: "The organizer has closed registrations for this event." },
    NOT_STARTED: { title: "Registrations not open yet", body: "Check back when the registration window opens." },
    ENDED: { title: "Registrations ended", body: "The registration window for this event has closed." },
    FULL: { title: "Sold out", body: "All available seats for this event have been claimed." },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9]{10,15}$/;

export default function PublicEventPage() {
    const { slug } = useParams();
    const navigate = useNavigate();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [loadError, setLoadError] = useState("");

    const [ticketCategoryId, setTicketCategoryId] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [answers, setAnswers] = useState({});
    const [errors, setErrors] = useState({});
    const [submitError, setSubmitError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const fetchEvent = () => {
        api.get(`/api/public/events/${slug}`)
            .then((res) => {
                setData(res.data);
                setNotFound(false);
                setLoadError("");
                const firstAvailable = res.data.tickets?.find((t) => t.remaining > 0);
                if (firstAvailable) {
                    setTicketCategoryId(String(firstAvailable.id));
                }
            })
            .catch((err) => {
                if (err.response?.status === 404) {
                    setNotFound(true);
                } else {
                    setLoadError("Could not reach the server. Please try again later.");
                }
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchEvent();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slug]);

    const setAnswer = (fieldId, value) => {
        setAnswers((prev) => ({ ...prev, [fieldId]: value }));
    };

    const toggleCheckbox = (fieldId, option) => {
        const current = Array.isArray(answers[fieldId]) ? answers[fieldId] : [];
        const next = current.includes(option)
            ? current.filter((o) => o !== option)
            : [...current, option];
        setAnswer(fieldId, next);
    };

    const validateClient = () => {
        const e = {};
        if (!ticketCategoryId) e.ticketCategoryId = "Please select a ticket category";
        if (!name.trim()) e.name = "Full name is required";
        if (!EMAIL_RE.test(email.trim())) e.email = "Enter a valid email address";

        for (const f of data?.formFields || []) {
            const key = `answers.${f.id}`;
            if (f.type === "CHECKBOX") {
                const selected = Array.isArray(answers[f.id]) ? answers[f.id] : [];
                if (f.required && selected.length === 0) {
                    e[key] = `${f.label} is required`;
                }
                continue;
            }
            const val = (answers[f.id] ?? "").toString().trim();
            if (f.required && !val) {
                e[key] = `${f.label} is required`;
                continue;
            }
            if (!val) continue;
            if (f.type === "EMAIL" && !EMAIL_RE.test(val)) e[key] = `Enter a valid email for ${f.label}`;
            if (f.type === "PHONE" && !PHONE_RE.test(val.replace(/[\s()-]/g, ""))) e[key] = `${f.label} must be 10-15 digits (optional +)`;
            if (f.type === "NUMBER" && Number.isNaN(Number(val))) e[key] = `${f.label} must be a valid number`;
        }
        return e;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError("");
        const clientErrors = validateClient();
        setErrors(clientErrors);
        if (Object.keys(clientErrors).length > 0) return;

        setSubmitting(true);
        try {
            const payload = {
                ticketCategoryId: Number(ticketCategoryId),
                name: name.trim(),
                email: email.trim(),
                answers,
            };
            const res = await api.post(`/api/public/events/${slug}/register`, payload);
            navigate(`/event/${slug}/confirmation?code=${encodeURIComponent(res.data.registrationCode)}`, {
                state: { confirmation: res.data },
            });
        } catch (err) {
            const body = err.response?.data;
            if (body?.errors) setErrors(body.errors);
            setSubmitError(body?.message || "Could not complete registration. Please try again.");
            if (err.response?.status === 409) {
                api.get(`/api/public/events/${slug}`).then((r) => setData(r.data)).catch(() => {});
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 max-w-5xl mx-auto px-4 py-12 space-y-6">
                <Skeleton className="h-64 w-full rounded-3xl" />
                <Skeleton className="h-10 w-72" />
                <Skeleton className="h-48 w-full rounded-2xl" />
            </div>
        );
    }

    if (loadError) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
                <Card className="max-w-md w-full text-center space-y-3">
                    <h1 className="text-xl font-bold text-slate-900">Unable to load event</h1>
                    <p className="text-sm text-slate-500">{loadError}</p>
                    <Button
                        type="button"
                        onClick={() => { setLoading(true); setLoadError(""); fetchEvent(); }}
                    >
                        Retry
                    </Button>
                </Card>
            </div>
        );
    }

    if (notFound || !data) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
                <Card className="max-w-md w-full text-center space-y-2">
                    <h1 className="text-2xl font-bold text-slate-900">Event not found</h1>
                    <p className="text-sm text-slate-500">
                        This event page does not exist or is not currently published.
                    </p>
                </Card>
            </div>
        );
    }

    const stateMsg = STATE_MESSAGES[data.registrationState];
    const primaryColor = data.pageSettings?.primaryColor || "#4f46e5";
    const fieldErr = (k) => errors[k] && <p className="text-xs text-red-600 mt-1">{errors[k]}</p>;
    const inputCls = (k) =>
        `w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
            errors[k] ? "border-red-500" : "border-slate-300"
        }`;

    return (
        <PublicEventRenderer
            data={data}
            registrationSlot={
                <Card className="p-6 sm:p-8 space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl flex items-center justify-center text-white shrink-0" style={{ backgroundColor: primaryColor }}>
                                <Ticket className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Register for {data.name}</h2>
                                <p className="text-sm text-slate-500">Free registration · Instant QR ticket</p>
                            </div>
                        </div>
                        {data.seatsRemaining != null && data.registrationState === "OPEN" && (
                            <Badge variant="primary">{data.seatsRemaining} total seats left</Badge>
                        )}
                    </div>

                    {stateMsg ? (
                        <Alert variant="warning">
                            <p className="font-semibold">{stateMsg.title}</p>
                            <p className="mt-0.5">{stateMsg.body}</p>
                        </Alert>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                            {submitError && <Alert variant="error">{submitError}</Alert>}

                            <div>
                                <label className="block text-sm font-semibold text-slate-800 mb-2">Select ticket *</label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {data.tickets?.map((t) => {
                                        const soldOut = t.remaining <= 0;
                                        const selected = String(t.id) === String(ticketCategoryId);
                                        return (
                                            <label
                                                key={t.id}
                                                className={`rounded-xl border p-4 flex items-center justify-between gap-2 transition ${
                                                    soldOut
                                                        ? "bg-slate-50 border-slate-200 opacity-50 cursor-not-allowed"
                                                        : selected
                                                        ? "border-2 bg-indigo-50/40 cursor-pointer"
                                                        : "border-slate-200 hover:border-slate-300 cursor-pointer"
                                                }`}
                                                style={selected && !soldOut ? { borderColor: primaryColor } : undefined}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="radio"
                                                        name="ticketCategoryId"
                                                        disabled={soldOut}
                                                        checked={selected}
                                                        onChange={() => setTicketCategoryId(String(t.id))}
                                                    />
                                                    <div>
                                                        <p className="font-semibold text-sm text-slate-900">{t.name}</p>
                                                        <p className="text-xs text-slate-500">Free</p>
                                                    </div>
                                                </div>
                                                <Badge variant={soldOut ? "danger" : "success"}>
                                                    {soldOut ? "Sold out" : `${t.remaining} left`}
                                                </Badge>
                                            </label>
                                        );
                                    })}
                                </div>
                                {fieldErr("ticketCategoryId")}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="pub-name" className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
                                    <input
                                        id="pub-name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Jane Doe"
                                        className={inputCls("name")}
                                    />
                                    {fieldErr("name")}
                                </div>
                                <div>
                                    <label htmlFor="pub-email" className="block text-sm font-medium text-slate-700 mb-1">Email *</label>
                                    <input
                                        id="pub-email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="jane@example.com"
                                        className={inputCls("email")}
                                    />
                                    {fieldErr("email")}
                                </div>
                            </div>

                            {data.formFields?.map((f) => {
                                const k = `answers.${f.id}`;
                                const val = answers[f.id] ?? "";
                                return (
                                    <div key={f.id}>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">
                                            {f.label} {f.required ? "*" : ""}
                                        </label>

                                        {f.type === "TEXTAREA" ? (
                                            <textarea
                                                rows={3}
                                                value={val}
                                                onChange={(e) => setAnswer(f.id, e.target.value)}
                                                className={inputCls(k)}
                                            />
                                        ) : f.type === "DROPDOWN" ? (
                                            <select
                                                value={val}
                                                onChange={(e) => setAnswer(f.id, e.target.value)}
                                                className={inputCls(k)}
                                            >
                                                <option value="">Select {f.label}...</option>
                                                {f.options?.map((o) => (
                                                    <option key={o} value={o}>{o}</option>
                                                ))}
                                            </select>
                                        ) : f.type === "RADIO" ? (
                                            <div className="flex flex-wrap gap-4 pt-1">
                                                {f.options?.map((o) => (
                                                    <label key={o} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                                                        <input
                                                            type="radio"
                                                            name={`field_${f.id}`}
                                                            checked={val === o}
                                                            onChange={() => setAnswer(f.id, o)}
                                                        />
                                                        {o}
                                                    </label>
                                                ))}
                                            </div>
                                        ) : f.type === "CHECKBOX" ? (
                                            <div className="flex flex-wrap gap-4 pt-1">
                                                {f.options?.map((o) => {
                                                    const checked = Array.isArray(val) && val.includes(o);
                                                    return (
                                                        <label key={o} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                                                            <input
                                                                type="checkbox"
                                                                checked={checked}
                                                                onChange={() => toggleCheckbox(f.id, o)}
                                                            />
                                                            {o}
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <input
                                                type={
                                                    f.type === "DATE"
                                                        ? "date"
                                                        : f.type === "NUMBER"
                                                        ? "number"
                                                        : f.type === "EMAIL"
                                                        ? "email"
                                                        : "text"
                                                }
                                                value={val}
                                                onChange={(e) => setAnswer(f.id, e.target.value)}
                                                className={inputCls(k)}
                                            />
                                        )}

                                        {fieldErr(k)}
                                    </div>
                                );
                            })}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full sm:w-auto rounded-xl text-white px-7 py-3 text-sm font-semibold shadow-sm hover:opacity-90 disabled:opacity-60 cursor-pointer"
                                style={{ backgroundColor: primaryColor }}
                            >
                                {submitting ? "Submitting registration..." : "Complete registration"}
                            </button>
                        </form>
                    )}
                </Card>
            }
        />
    );
}
