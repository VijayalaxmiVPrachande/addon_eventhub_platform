import { useEffect, useState } from "react";
import { Pencil, Plus, Ticket, Trash2 } from "lucide-react";
import api from "../../api/axios";
import { Alert, Badge, Button, Card, EmptyState, TableSkeleton } from "../ui";

const toInputDateTime = (val) => (val ? val.slice(0, 16) : "");

export default function TicketsTab({ eventId }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const [settings, setSettings] = useState({
        registrationStart: "",
        registrationEnd: "",
        maxRegistrations: "",
    });
    const [savingSettings, setSavingSettings] = useState(false);

    const [newTicket, setNewTicket] = useState({ name: "", quantity: "100" });
    const [addingTicket, setAddingTicket] = useState(false);

    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ name: "", quantity: "" });
    const [savingEdit, setSavingEdit] = useState(false);

    const applyResponse = (resData) => {
        setData(resData);
        setSettings({
            registrationStart: toInputDateTime(resData.registrationStart),
            registrationEnd: toInputDateTime(resData.registrationEnd),
            maxRegistrations: resData.maxRegistrations != null ? String(resData.maxRegistrations) : "",
        });
    };

    useEffect(() => {
        api.get(`/api/events/${eventId}/ticketing`)
            .then((res) => applyResponse(res.data))
            .catch((err) => setError(err.response?.data?.message || "Could not load ticketing settings"))
            .finally(() => setLoading(false));
    }, [eventId]);

    const handleSaveSettings = async (e) => {
        e.preventDefault();
        setError("");
        setNotice("");
        if (settings.registrationStart && settings.registrationEnd && settings.registrationEnd <= settings.registrationStart) {
            setError("Registration end must be after registration start.");
            return;
        }
        setSavingSettings(true);
        try {
            const payload = {
                registrationStart: settings.registrationStart || null,
                registrationEnd: settings.registrationEnd || null,
                maxRegistrations: settings.maxRegistrations ? Number(settings.maxRegistrations) : null,
            };
            const res = await api.put(`/api/events/${eventId}/ticketing/settings`, payload);
            applyResponse(res.data);
            setNotice("Registration window and capacity saved.");
        } catch (err) {
            setError(err.response?.data?.message || "Could not save settings");
        } finally {
            setSavingSettings(false);
        }
    };

    const handleAddTicket = async (e) => {
        e.preventDefault();
        setError("");
        setNotice("");
        if (!newTicket.name.trim()) {
            setError("Ticket name is required.");
            return;
        }
        const qty = Number(newTicket.quantity);
        if (!Number.isInteger(qty) || qty < 1) {
            setError("Quantity must be at least 1.");
            return;
        }
        setAddingTicket(true);
        try {
            const res = await api.post(`/api/events/${eventId}/tickets`, {
                name: newTicket.name.trim(),
                quantity: qty,
            });
            applyResponse(res.data);
            setNewTicket({ name: "", quantity: "100" });
            setNotice("Ticket category added.");
        } catch (err) {
            setError(err.response?.data?.message || "Could not add ticket category");
        } finally {
            setAddingTicket(false);
        }
    };

    const startEdit = (t) => {
        setEditingId(t.id);
        setEditForm({ name: t.name, quantity: String(t.quantity) });
        setError("");
        setNotice("");
    };

    const handleUpdateTicket = async (ticketId) => {
        setError("");
        setNotice("");
        if (!editForm.name.trim()) {
            setError("Ticket name is required.");
            return;
        }
        const qty = Number(editForm.quantity);
        if (!Number.isInteger(qty) || qty < 1) {
            setError("Quantity must be at least 1.");
            return;
        }
        setSavingEdit(true);
        try {
            const res = await api.put(`/api/events/${eventId}/tickets/${ticketId}`, {
                name: editForm.name.trim(),
                quantity: qty,
            });
            applyResponse(res.data);
            setEditingId(null);
            setNotice("Ticket category updated.");
        } catch (err) {
            setError(err.response?.data?.message || "Could not update ticket category");
        } finally {
            setSavingEdit(false);
        }
    };

    const handleDeleteTicket = async (ticketId) => {
        setError("");
        setNotice("");
        try {
            const res = await api.delete(`/api/events/${eventId}/tickets/${ticketId}`);
            applyResponse(res.data);
            setNotice("Ticket category deleted.");
        } catch (err) {
            setError(err.response?.data?.message || "Could not delete ticket category");
        }
    };

    if (loading) return <TableSkeleton rows={4} />;

    return (
        <div className="space-y-6">
            {error && <Alert variant="error">{error}</Alert>}
            {notice && <Alert variant="success">{notice}</Alert>}

            <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">Registration window &amp; overall capacity</h2>
                        <p className="text-sm text-slate-500">All tickets are free. Leave window dates blank to allow registrations anytime while published.</p>
                    </div>
                    {data && (
                        <div className="flex items-center gap-2 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2">
                            <span className="text-slate-600">Total registered: <strong className="text-slate-900">{data.totalRegistrations}</strong></span>
                            {data.seatsRemaining != null && (
                                <span className="text-slate-600">· Remaining: <strong className="text-indigo-600">{data.seatsRemaining}</strong></span>
                            )}
                        </div>
                    )}
                </div>

                <form onSubmit={handleSaveSettings} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="reg-start" className="block text-sm font-medium text-slate-700 mb-1">Registration opens</label>
                        <input
                            id="reg-start"
                            type="datetime-local"
                            value={settings.registrationStart}
                            onChange={(e) => setSettings({ ...settings, registrationStart: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="reg-end" className="block text-sm font-medium text-slate-700 mb-1">Registration closes</label>
                        <input
                            id="reg-end"
                            type="datetime-local"
                            value={settings.registrationEnd}
                            onChange={(e) => setSettings({ ...settings, registrationEnd: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="reg-max" className="block text-sm font-medium text-slate-700 mb-1">Max total registrations (optional)</label>
                        <input
                            id="reg-max"
                            type="number"
                            min="1"
                            placeholder="Unlimited"
                            value={settings.maxRegistrations}
                            onChange={(e) => setSettings({ ...settings, maxRegistrations: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div className="md:col-span-3 flex justify-end">
                        <Button type="submit" loading={savingSettings}>
                            {savingSettings ? "Saving..." : "Save limits"}
                        </Button>
                    </div>
                </form>
            </Card>

            <Card className="space-y-4">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">Ticket categories</h2>
                    <p className="text-sm text-slate-500">At least one ticket category is required before publishing the event.</p>
                </div>

                {data?.tickets?.length === 0 ? (
                    <EmptyState
                        icon={Ticket}
                        title="No ticket categories yet"
                        description="Add a free ticket category below (e.g. General Admission, Student Pass, VIP)."
                    />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="py-2.5 pr-4 font-semibold">Category</th>
                                    <th className="py-2.5 pr-4 font-semibold">Capacity</th>
                                    <th className="py-2.5 pr-4 font-semibold">Registered</th>
                                    <th className="py-2.5 pr-4 font-semibold">Remaining</th>
                                    <th className="py-2.5 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {data?.tickets?.map((t) => (
                                    <tr key={t.id} className="hover:bg-slate-50/70">
                                        <td className="py-3 pr-4 font-medium text-slate-900">
                                            {editingId === t.id ? (
                                                <input
                                                    value={editForm.name}
                                                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                                                />
                                            ) : (
                                                t.name
                                            )}
                                        </td>
                                        <td className="py-3 pr-4">
                                            {editingId === t.id ? (
                                                <input
                                                    type="number"
                                                    min={Math.max(1, t.registered)}
                                                    value={editForm.quantity}
                                                    onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
                                                    className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                                                />
                                            ) : (
                                                t.quantity
                                            )}
                                        </td>
                                        <td className="py-3 pr-4 text-slate-600">{t.registered}</td>
                                        <td className="py-3 pr-4">
                                            <Badge variant={t.remaining === 0 ? "danger" : "success"}>
                                                {t.remaining === 0 ? "Sold out" : `${t.remaining} left`}
                                            </Badge>
                                        </td>
                                        <td className="py-3 text-right space-x-2">
                                            {editingId === t.id ? (
                                                <>
                                                    <Button type="button" size="sm" loading={savingEdit} onClick={() => handleUpdateTicket(t.id)}>
                                                        Save
                                                    </Button>
                                                    <Button type="button" variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                                                        Cancel
                                                    </Button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => startEdit(t)}
                                                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline px-2 py-1 cursor-pointer"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" /> Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteTicket(t.id)}
                                                        disabled={t.registered > 0}
                                                        title={t.registered > 0 ? "Cannot delete a ticket that already has registrations" : "Delete ticket"}
                                                        className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 disabled:opacity-40 disabled:cursor-not-allowed px-2 py-1 cursor-pointer"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" /> Delete
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <form onSubmit={handleAddTicket} className="pt-4 border-t border-slate-100 flex flex-wrap items-end gap-3">
                    <div className="flex-1 min-w-[200px]">
                        <label htmlFor="new-ticket-name" className="block text-sm font-medium text-slate-700 mb-1">New category name</label>
                        <input
                            id="new-ticket-name"
                            placeholder="e.g. General Admission"
                            value={newTicket.name}
                            onChange={(e) => setNewTicket({ ...newTicket, name: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div className="w-36">
                        <label htmlFor="new-ticket-qty" className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
                        <input
                            id="new-ticket-qty"
                            type="number"
                            min="1"
                            value={newTicket.quantity}
                            onChange={(e) => setNewTicket({ ...newTicket, quantity: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <Button type="submit" loading={addingTicket}>
                        <Plus className="h-4 w-4" />
                        {addingTicket ? "Adding..." : "Add ticket"}
                    </Button>
                </form>
            </Card>
        </div>
    );
}
