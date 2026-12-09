import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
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
        setLoading(true);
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
            {error && <div className="rounded-lg bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

            {data && (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="bg-white rounded-2xl shadow-sm p-5">
                            <p className="text-sm text-gray-500">Total registrations</p>
                            <p className="text-3xl font-bold text-gray-900 mt-1">{data.totalEventRegistrations}</p>
                        </div>
                        <div className="bg-white rounded-2xl shadow-sm p-5">
                            <p className="text-sm text-gray-500">Overall seats remaining</p>
                            <p className="text-3xl font-bold text-indigo-600 mt-1">
                                {data.seatsRemaining == null ? "Unlimited" : data.seatsRemaining}
                            </p>
                        </div>
                        <div className="bg-white rounded-2xl shadow-sm p-5 sm:col-span-2 lg:col-span-1">
                            <p className="text-sm text-gray-500 mb-2">By ticket category</p>
                            {data.ticketBreakdown.length === 0 ? (
                                <p className="text-xs text-gray-400">No ticket categories</p>
                            ) : (
                                <ul className="space-y-1 text-xs">
                                    {data.ticketBreakdown.map((t) => (
                                        <li key={t.id} className="flex justify-between text-gray-700">
                                            <span className="font-medium truncate">{t.name}</span>
                                            <span>{t.registered} / {t.quantity} ({t.remaining} left)</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>

                    {data.registrationsOverTime?.length > 0 && (
                        <section className="bg-white rounded-2xl shadow-sm p-5 space-y-3">
                            <h3 className="text-sm font-semibold text-gray-900">Registrations over time</h3>
                            <div className="w-full overflow-x-auto">
                                {(() => {
                                    const points = data.registrationsOverTime;
                                    const maxCount = Math.max(...points.map((p) => p.count), 1);
                                    const barWidth = 36;
                                    const gap = 14;
                                    const width = Math.max(320, points.length * (barWidth + gap) + 20);
                                    const height = 140;
                                    return (
                                        <svg width={width} height={height} className="block">
                                            {points.map((pt, idx) => {
                                                const barH = Math.max(4, Math.round((pt.count / maxCount) * 90));
                                                const x = 10 + idx * (barWidth + gap);
                                                const y = 105 - barH;
                                                return (
                                                    <g key={pt.date}>
                                                        <rect x={x} y={y} width={barWidth} height={barH} rx={6} fill="#4f46e5" />
                                                        <text x={x + barWidth / 2} y={y - 4} textAnchor="middle" fontSize="11" fill="#374151" fontWeight="600">
                                                            {pt.count}
                                                        </text>
                                                        <text x={x + barWidth / 2} y={125} textAnchor="middle" fontSize="10" fill="#6b7280">
                                                            {pt.date.slice(5)}
                                                        </text>
                                                    </g>
                                                );
                                            })}
                                        </svg>
                                    );
                                })()}
                            </div>
                        </section>
                    )}
                </>
            )}

            <section className="bg-white rounded-2xl shadow-sm p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-gray-900">Participants</h2>
                    <button
                        type="button"
                        onClick={handleExport}
                        disabled={exporting || !data || data.totalElements === 0}
                        className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {exporting ? "Exporting..." : "Export CSV"}
                    </button>
                </div>

                <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <input
                        placeholder="Search name, email, phone..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                        className="lg:col-span-2 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <select
                        value={ticketId}
                        onChange={(e) => { setTicketId(e.target.value); setPage(0); }}
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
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
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />
                    <div className="flex gap-2">
                        <input
                            type="date"
                            value={to}
                            onChange={(e) => { setTo(e.target.value); setPage(0); }}
                            title="To date"
                            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
                        />
                        {(search || ticketId || from || to) && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="rounded-lg border px-3 py-2 text-xs text-gray-600 hover:bg-gray-50"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                </form>

                {loading && !data ? (
                    <p className="text-sm text-gray-500 py-4">Loading participants...</p>
                ) : data?.content?.length === 0 ? (
                    <p className="text-sm text-gray-500 bg-gray-50 rounded-xl p-6 text-center">
                        No participants match the current filters.
                    </p>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-gray-500 border-b">
                                    <tr>
                                        <th className="py-2 pr-4">Code</th>
                                        <th className="py-2 pr-4">Name</th>
                                        <th className="py-2 pr-4">Email</th>
                                        <th className="py-2 pr-4">Phone</th>
                                        <th className="py-2 pr-4">Ticket</th>
                                        <th className="py-2 pr-4">Registered</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {data?.content?.map((p) => (
                                        <tr
                                            key={p.id}
                                            onClick={() => openDetail(p.id)}
                                            className="hover:bg-indigo-50/40 cursor-pointer transition-colors"
                                        >
                                            <td className="py-3 pr-4 font-mono text-xs text-indigo-700 font-medium">{p.registrationCode}</td>
                                            <td className="py-3 pr-4 font-medium text-gray-900">{p.name}</td>
                                            <td className="py-3 pr-4 text-gray-600">{p.email}</td>
                                            <td className="py-3 pr-4 text-gray-600">{p.phone || "—"}</td>
                                            <td className="py-3 pr-4">
                                                <span className="text-xs bg-gray-100 text-gray-800 px-2 py-0.5 rounded-full">
                                                    {p.ticketCategory}
                                                </span>
                                            </td>
                                            <td className="py-3 pr-4 text-gray-500 text-xs">{formatDateTime(p.createdAt)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {data.totalPages > 1 && (
                            <div className="flex items-center justify-between pt-2 text-sm text-gray-600">
                                <span>
                                    Page {data.page + 1} of {data.totalPages} ({data.totalElements} total)
                                </span>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        disabled={data.page === 0}
                                        onClick={() => setPage((p) => Math.max(0, p - 1))}
                                        className="rounded-lg border px-3 py-1 disabled:opacity-40"
                                    >
                                        Previous
                                    </button>
                                    <button
                                        type="button"
                                        disabled={data.page + 1 >= data.totalPages}
                                        onClick={() => setPage((p) => p + 1)}
                                        className="rounded-lg border px-3 py-1 disabled:opacity-40"
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </section>

            {selected && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
                    <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between border-b pb-3">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Participant details</h3>
                                {!detailLoading && <p className="text-xs font-mono text-indigo-600">{selected.registrationCode}</p>}
                            </div>
                            <button type="button" onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-700 text-xl">
                                ×
                            </button>
                        </div>

                        {detailLoading ? (
                            <p className="text-sm text-gray-500 py-4">Loading...</p>
                        ) : (
                            <div className="space-y-4 text-sm">
                                <dl className="divide-y">
                                    <div className="py-2 flex justify-between gap-4">
                                        <dt className="text-gray-500">Full Name</dt>
                                        <dd className="font-medium text-gray-900 text-right">{selected.name}</dd>
                                    </div>
                                    <div className="py-2 flex justify-between gap-4">
                                        <dt className="text-gray-500">Email</dt>
                                        <dd className="font-medium text-gray-900 text-right">{selected.email}</dd>
                                    </div>
                                    <div className="py-2 flex justify-between gap-4">
                                        <dt className="text-gray-500">Phone</dt>
                                        <dd className="font-medium text-gray-900 text-right">{selected.phone || "—"}</dd>
                                    </div>
                                    <div className="py-2 flex justify-between gap-4">
                                        <dt className="text-gray-500">Ticket Category</dt>
                                        <dd className="font-medium text-gray-900 text-right">{selected.ticketCategory}</dd>
                                    </div>
                                    <div className="py-2 flex justify-between gap-4">
                                        <dt className="text-gray-500">Registered At</dt>
                                        <dd className="font-medium text-gray-900 text-right">{formatDateTime(selected.createdAt)}</dd>
                                    </div>
                                </dl>

                                {selected.answers?.length > 0 && (
                                    <div className="space-y-2 pt-2">
                                        <h4 className="font-semibold text-gray-900">Form responses</h4>
                                        <dl className="divide-y rounded-xl border bg-gray-50/70 px-3">
                                            {selected.answers.map((a, idx) => (
                                                <div key={idx} className="py-2 flex justify-between gap-4">
                                                    <dt className="text-gray-500">{a.label}</dt>
                                                    <dd className="font-medium text-gray-900 text-right">{a.value}</dd>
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
