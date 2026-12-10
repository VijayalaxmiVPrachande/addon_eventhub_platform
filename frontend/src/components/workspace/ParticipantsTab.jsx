import { useCallback, useEffect, useState } from "react";
import { Download, Search, Ticket, Users, X } from "lucide-react";
import api from "../../api/axios";
import { Alert, Badge, Button, Card, EmptyState, TableSkeleton } from "../ui";
import { formatDateTime } from "../../utils/format";

export default function ParticipantsTab({ eventId }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [ticketId, setTicketId] = useState("");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [page, setPage] = useState(0);

    const [exporting, setExporting] = useState(false);
    const [selected, setSelected] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);

    const buildParams = useCallback((p = page) => {
        const params = { page: p, size: 20 };
        if (search.trim()) params.search = search.trim();
        if (ticketId) params.ticketId = ticketId;
        if (from) params.from = from;
        if (to) params.to = to;
        return params;
    }, [search, ticketId, from, to, page]);

    const load = useCallback(() => {
        api.get(`/api/events/${eventId}/participants`, { params: buildParams() })
            .then((res) => {
                setData(res.data);
                setError("");
            })
            .catch((err) => setError(err.response?.data?.message || "Could not load participants"))
            .finally(() => setLoading(false));
    }, [eventId, buildParams]);

    useEffect(() => {
        load();
    }, [load]);

    const handleFilterSubmit = (e) => {
        e.preventDefault();
        setPage(0);
        load();
    };

    const clearFilters = () => {
        setSearch("");
        setTicketId("");
        setFrom("");
        setTo("");
        setPage(0);
    };

    const handleExport = async () => {
        setExporting(true);
        setError("");
        try {
            const params = buildParams(0);
            delete params.page;
            delete params.size;
            const res = await api.get(`/api/events/${eventId}/participants/export`, {
                params,
                responseType: "blob",
            });
            const blobUrl = URL.createObjectURL(new Blob([res.data], { type: "text/csv;charset=utf-8;" }));
            const link = document.createElement("a");
            link.href = blobUrl;
            link.setAttribute("download", `participants-event-${eventId}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(blobUrl);
        } catch (err) {
            setError(err.response?.data?.message || "Could not export CSV");
        } finally {
            setExporting(false);
        }
    };

    const openDetail = async (id) => {
        setDetailLoading(true);
        setSelected({ loading: true });
        try {
            const res = await api.get(`/api/events/${eventId}/participants/${id}`);
            setSelected(res.data);
        } catch (err) {
            setSelected(null);
            setError(err.response?.data?.message || "Could not load participant details");
        } finally {
            setDetailLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {error && <Alert variant="error">{error}</Alert>}

            {data && (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <Card className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-sm font-medium text-slate-500">Total registrations</p>
                                <p className="text-3xl font-bold text-slate-900 mt-1">{data.totalEventRegistrations}</p>
                            </div>
                            <div className="h-11 w-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                <Users className="h-5 w-5" />
                            </div>
                        </Card>
                        <Card className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-sm font-medium text-slate-500">Overall seats remaining</p>
                                <p className="text-3xl font-bold text-indigo-600 mt-1">
                                    {data.seatsRemaining == null ? "Unlimited" : data.seatsRemaining}
                                </p>
                            </div>
                            <div className="h-11 w-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                <Ticket className="h-5 w-5" />
                            </div>
                        </Card>
                        <Card className="sm:col-span-2 lg:col-span-1">
                            <p className="text-sm font-medium text-slate-500 mb-2">By ticket category</p>
                            {data.ticketBreakdown.length === 0 ? (
                                <p className="text-xs text-slate-400">No ticket categories</p>
                            ) : (
                                <ul className="space-y-1.5 text-xs">
                                    {data.ticketBreakdown.map((t) => (
                                        <li key={t.id} className="flex justify-between text-slate-700">
                                            <span className="font-medium truncate">{t.name}</span>
                                            <span className="text-slate-500">
                                                <strong className="text-slate-900">{t.registered}</strong> / {t.quantity} ({t.remaining} left)
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Card>
                    </div>

                    {data.registrationsOverTime?.length > 0 && (
                        <Card className="space-y-3">
                            <h3 className="text-sm font-semibold text-slate-900">Registrations over time</h3>
                            <div className="w-full overflow-x-auto">
                                {(() => {
                                    const points = data.registrationsOverTime;
                                    const maxCount = Math.max(...points.map((p) => p.count), 1);
                                    const barWidth = 40;
                                    const gap = 16;
                                    const width = Math.max(320, points.length * (barWidth + gap) + 24);
                                    const height = 148;
                                    return (
                                        <svg width={width} height={height} className="block">
                                            <line x1="8" y1="112" x2={width - 8} y2="112" stroke="#e2e8f0" strokeWidth="1" />
                                            {points.map((pt, idx) => {
                                                const barH = Math.max(6, Math.round((pt.count / maxCount) * 88));
                                                const x = 12 + idx * (barWidth + gap);
                                                const y = 112 - barH;
                                                return (
                                                    <g key={pt.date}>
                                                        <rect x={x} y={y} width={barWidth} height={barH} rx={8} fill="#4f46e5" />
                                                        <text x={x + barWidth / 2} y={y - 6} textAnchor="middle" fontSize="11" fill="#0f172a" fontWeight="600">
                                                            {pt.count}
                                                        </text>
                                                        <text x={x + barWidth / 2} y={132} textAnchor="middle" fontSize="11" fill="#64748b">
                                                            {pt.date.slice(5)}
                                                        </text>
                                                    </g>
                                                );
                                            })}
                                        </svg>
                                    );
                                })()}
                            </div>
                        </Card>
                    )}
                </>
            )}

            <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-slate-900">Participants</h2>
                    <Button
                        type="button"
                        loading={exporting}
                        disabled={!data || data.totalElements === 0}
                        onClick={handleExport}
                    >
                        <Download className="h-4 w-4" />
                        {exporting ? "Exporting..." : "Export CSV"}
                    </Button>
                </div>

                <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <div className="lg:col-span-2 relative">
                        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            placeholder="Search name, email, phone..."
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <select
                        value={ticketId}
                        onChange={(e) => { setTicketId(e.target.value); setPage(0); }}
                        className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="">All ticket types</option>
                        {data?.ticketBreakdown?.map((t) => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                    </select>
                    <input
                        type="date"
                        value={from}
                        onChange={(e) => { setFrom(e.target.value); setPage(0); }}
                        title="From date"
                        className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <div className="flex gap-2">
                        <input
                            type="date"
                            value={to}
                            onChange={(e) => { setTo(e.target.value); setPage(0); }}
                            title="To date"
                            className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                        {(search || ticketId || from || to) && (
                            <Button type="button" variant="secondary" size="sm" onClick={clearFilters}>
                                Clear
                            </Button>
                        )}
                    </div>
                </form>

                {loading && !data ? (
                    <TableSkeleton rows={5} />
                ) : data?.content?.length === 0 ? (
                    <EmptyState
                        icon={Users}
                        title="No participants found"
                        description="No registrations match the current search or date filters."
                    />
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                    <tr>
                                        <th className="py-2.5 pr-4 font-semibold">Code</th>
                                        <th className="py-2.5 pr-4 font-semibold">Name</th>
                                        <th className="py-2.5 pr-4 font-semibold">Email</th>
                                        <th className="py-2.5 pr-4 font-semibold">Phone</th>
                                        <th className="py-2.5 pr-4 font-semibold">Ticket</th>
                                        <th className="py-2.5 pr-4 font-semibold">Registered</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {data?.content?.map((p) => (
                                        <tr
                                            key={p.id}
                                            onClick={() => openDetail(p.id)}
                                            className="hover:bg-indigo-50/50 cursor-pointer transition-colors"
                                        >
                                            <td className="py-3 pr-4 font-mono text-xs text-indigo-700 font-semibold">{p.registrationCode}</td>
                                            <td className="py-3 pr-4 font-medium text-slate-900">{p.name}</td>
                                            <td className="py-3 pr-4 text-slate-600">{p.email}</td>
                                            <td className="py-3 pr-4 text-slate-600">{p.phone || "—"}</td>
                                            <td className="py-3 pr-4">
                                                <Badge variant="neutral">{p.ticketCategory}</Badge>
                                            </td>
                                            <td className="py-3 pr-4 text-slate-500 text-xs">{formatDateTime(p.createdAt)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {data.totalPages > 1 && (
                            <div className="flex items-center justify-between pt-2 text-sm text-slate-600">
                                <span>
                                    Page {data.page + 1} of {data.totalPages} ({data.totalElements} total)
                                </span>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="sm"
                                        disabled={data.page === 0}
                                        onClick={() => setPage((p) => Math.max(0, p - 1))}
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="sm"
                                        disabled={data.page + 1 >= data.totalPages}
                                        onClick={() => setPage((p) => p + 1)}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </Card>

            {selected && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setSelected(null)}>
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">Participant details</h3>
                                {!detailLoading && <p className="text-xs font-mono text-indigo-600">{selected.registrationCode}</p>}
                            </div>
                            <button type="button" onClick={() => setSelected(null)} aria-label="Close modal" className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {detailLoading ? (
                            <p className="text-sm text-slate-500 py-4">Loading...</p>
                        ) : (
                            <div className="space-y-4 text-sm">
                                <dl className="divide-y divide-slate-100">
                                    <div className="py-2 flex justify-between gap-4">
                                        <dt className="text-slate-500">Full Name</dt>
                                        <dd className="font-medium text-slate-900 text-right">{selected.name}</dd>
                                    </div>
                                    <div className="py-2 flex justify-between gap-4">
                                        <dt className="text-slate-500">Email</dt>
                                        <dd className="font-medium text-slate-900 text-right">{selected.email}</dd>
                                    </div>
                                    <div className="py-2 flex justify-between gap-4">
                                        <dt className="text-slate-500">Phone</dt>
                                        <dd className="font-medium text-slate-900 text-right">{selected.phone || "—"}</dd>
                                    </div>
                                    <div className="py-2 flex justify-between gap-4">
                                        <dt className="text-slate-500">Ticket Category</dt>
                                        <dd className="font-medium text-slate-900 text-right">{selected.ticketCategory}</dd>
                                    </div>
                                    <div className="py-2 flex justify-between gap-4">
                                        <dt className="text-slate-500">Registered At</dt>
                                        <dd className="font-medium text-slate-900 text-right">{formatDateTime(selected.createdAt)}</dd>
                                    </div>
                                </dl>

                                {selected.answers?.length > 0 && (
                                    <div className="space-y-2 pt-2">
                                        <h4 className="font-semibold text-slate-900">Form responses</h4>
                                        <dl className="divide-y divide-slate-200/70 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5">
                                            {selected.answers.map((a, idx) => (
                                                <div key={idx} className="py-2.5 flex justify-between gap-4">
                                                    <dt className="text-slate-500">{a.label}</dt>
                                                    <dd className="font-medium text-slate-900 text-right">{a.value}</dd>
                                                </div>
                                            ))}
                                        </dl>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
