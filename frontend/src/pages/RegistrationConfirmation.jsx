import { useEffect, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Download, Printer } from "lucide-react";
import QRCode from "qrcode";
import api from "../api/axios";
import { Button, Card, Skeleton } from "../components/ui";
import { formatDate, formatTime } from "../utils/format";

export default function RegistrationConfirmation() {
    const { slug } = useParams();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const code = searchParams.get("code") || location.state?.confirmation?.registrationCode || "";

    const [data, setData] = useState(location.state?.confirmation || null);
    const [loading, setLoading] = useState(!location.state?.confirmation && !!code);
    const [error, setError] = useState("");
    const [qrUrl, setQrUrl] = useState("");

    useEffect(() => {
        if (!data?.registrationCode) return;
        QRCode.toDataURL(data.registrationCode, { width: 180, margin: 1 })
            .then(setQrUrl)
            .catch(() => setQrUrl(""));
    }, [data?.registrationCode]);

    useEffect(() => {
        if (data || !code) return;
        api.get(`/api/public/registrations/${encodeURIComponent(code)}`)
            .then((res) => setData(res.data))
            .catch(() => setError("Registration confirmation not found."))
            .finally(() => setLoading(false));
    }, [code, data]);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
                <Skeleton className="h-96 max-w-lg w-full rounded-2xl" />
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
                <Card className="max-w-md w-full text-center space-y-3">
                    <h1 className="text-xl font-bold text-slate-900">Confirmation not found</h1>
                    <p className="text-sm text-slate-500">{error || "Missing registration code."}</p>
                    <Link to={`/event/${slug}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:underline">
                        <ArrowLeft className="h-4 w-4" /> Back to event page
                    </Link>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
            <Card className="max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="text-center space-y-2">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                        <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">You&apos;re registered!</h1>
                    <p className="text-sm text-slate-600">
                        Your spot for <span className="font-semibold text-slate-900">{data.eventName}</span> is confirmed.
                    </p>
                </div>

                <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-center sm:text-left">
                        <p className="text-xs uppercase tracking-wider text-indigo-600 font-semibold">Registration ID</p>
                        <p className="text-2xl font-mono font-bold text-indigo-950 mt-1">{data.registrationCode}</p>
                        <p className="text-xs text-indigo-700 mt-1">Show this QR code at check-in</p>
                    </div>
                    {qrUrl && (
                        <img
                            src={qrUrl}
                            alt={`QR code for ${data.registrationCode}`}
                            className="h-28 w-28 rounded-xl bg-white p-1.5 border border-indigo-100 shadow-xs"
                        />
                    )}
                </div>

                <dl className="divide-y divide-slate-100 text-sm">
                    <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-slate-500">Attendee</dt>
                        <dd className="font-medium text-slate-900 text-right">{data.attendeeName}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-slate-500">Email</dt>
                        <dd className="font-medium text-slate-900 text-right">{data.attendeeEmail}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-slate-500">Ticket</dt>
                        <dd className="font-medium text-slate-900 text-right">{data.ticketCategory}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-slate-500">Date &amp; time</dt>
                        <dd className="font-medium text-slate-900 text-right">
                            {formatDate(data.eventDate)} · {formatTime(data.startTime)} – {formatTime(data.endTime)}
                        </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-slate-500">{data.mode === "ONLINE" ? "Access" : "Venue"}</dt>
                        <dd className="font-medium text-slate-900 text-right">{data.venue}</dd>
                    </div>
                </dl>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 print:hidden">
                    <Link
                        to={`/event/${slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:underline"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to event page
                    </Link>
                    <div className="flex items-center gap-2">
                        {qrUrl && (
                            <a
                                href={qrUrl}
                                download={`ticket-${data.registrationCode}.png`}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700 shadow-xs transition-colors"
                            >
                                <Download className="h-4 w-4" />
                                Download QR
                            </a>
                        )}
                        <Button type="button" variant="secondary" onClick={() => window.print()}>
                            <Printer className="h-4 w-4" />
                            Print ticket
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
}
