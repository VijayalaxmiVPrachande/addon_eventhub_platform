import { useEffect, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import QRCode from "qrcode";
import api from "../api/axios";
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
        setLoading(true);
        api.get(`/api/public/registrations/${encodeURIComponent(code)}`)
            .then((res) => setData(res.data))
            .catch(() => setError("Registration confirmation not found."))
            .finally(() => setLoading(false));
    }, [code, data]);

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading confirmation...</div>;
    }

    if (error || !data) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
                <div className="bg-white rounded-2xl shadow-sm p-8 max-w-md w-full text-center space-y-3">
                    <h1 className="text-xl font-bold text-gray-900">Confirmation not found</h1>
                    <p className="text-sm text-gray-500">{error || "Missing registration code."}</p>
                    <Link to={`/event/${slug}`} className="inline-block text-sm font-medium text-indigo-600 hover:underline">
                        Back to event page
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 max-w-lg w-full p-6 sm:p-8 space-y-6">
                <div className="text-center space-y-2">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700 text-xl font-bold">
                        ✓
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">You're registered!</h1>
                    <p className="text-sm text-gray-600">
                        Your spot for <span className="font-semibold text-gray-900">{data.eventName}</span> is confirmed.
                    </p>
                </div>

                <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-center sm:text-left">
                        <p className="text-xs uppercase tracking-wider text-indigo-600 font-semibold">Registration ID</p>
                        <p className="text-2xl font-mono font-bold text-indigo-900 mt-1">{data.registrationCode}</p>
                        <p className="text-xs text-indigo-700 mt-1">Show this code at check-in</p>
                    </div>
                    {qrUrl && (
                        <img
                            src={qrUrl}
                            alt={`QR code for ${data.registrationCode}`}
                            className="h-28 w-28 rounded-lg bg-white p-1.5 border border-indigo-100 shadow-sm"
                        />
                    )}
                </div>

                <dl className="divide-y text-sm">
                    <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-gray-500">Attendee</dt>
                        <dd className="font-medium text-gray-900 text-right">{data.attendeeName}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-gray-500">Email</dt>
                        <dd className="font-medium text-gray-900 text-right">{data.attendeeEmail}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-gray-500">Ticket</dt>
                        <dd className="font-medium text-gray-900 text-right">{data.ticketCategory}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-gray-500">Date &amp; time</dt>
                        <dd className="font-medium text-gray-900 text-right">
                            {formatDate(data.eventDate)} · {formatTime(data.startTime)} – {formatTime(data.endTime)}
                        </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-gray-500">{data.mode === "ONLINE" ? "Access" : "Venue"}</dt>
                        <dd className="font-medium text-gray-900 text-right">{data.venue}</dd>
                    </div>
                </dl>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 print:hidden">
                    <Link
                        to={`/event/${slug}`}
                        className="text-sm font-medium text-indigo-600 hover:underline"
                    >
                        ← Back to event page
                    </Link>
                    <div className="flex items-center gap-2">
                        {qrUrl && (
                            <a
                                href={qrUrl}
                                download={`ticket-${data.registrationCode}.png`}
                                className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700"
                            >
                                Download QR
                            </a>
                        )}
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Print ticket
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
