import { useEffect, useState } from "react";
import api from "../../api/axios";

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
        setLoading(true);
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

    if (loading) return <p className="text-gray-500">Loading tickets & limits...</p>;

    return (
        <div className="space-y-6">
            {error && <div className="rounded-lg bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}
            {notice && <div className="rounded-lg bg-green-50 text-green-700 px-4 py-3 text-sm">{notice}</div>}

            <section className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">Registration window & overall capacity</h2>
                        <p className="text-sm text-gray-500">All tickets are free. Leave window dates blank to allow registrations anytime while published.</p>
                    </div>
                    {data && (
                        <div className="text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-1.5">
                            Total registered: <span className="font-semibold text-gray-900">{data.totalRegistrations}</span>
                            {data.seatsRemaining != null && (
                                <> · Remaining overall: <span className="font-semibold text-indigo-600">{data.seatsRemaining}</span></>
                            )}
                        </div>
                    )}
                </div>

                <form onSubmit={handleSaveSettings} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Registration opens</label>
                        <input
                            type="datetime-local"
                            value={settings.registrationStart}
                            onChange={(e) => setSettings({ ...settings, registrationStart: e.target.value })}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Registration closes</label>
                        <input
                            type="datetime-local"
                            value={settings.registrationEnd}
                            onChange={(e) => setSettings({ ...settings, registrationEnd: e.target.value })}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Max total registrations (optional)</label>
                        <input
                            type="number"
                            min="1"
                            placeholder="Unlimited"
                            value={settings.maxRegistrations}
                            onChange={(e) => setSettings({ ...settings, maxRegistrations: e.target.value })}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div className="md:col-span-3 flex justify-end">
                        <button
                            type="submit"
                            disabled={savingSettings}
                            className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-60"
                        >
                            {savingSettings ? "Saving..." : "Save limits"}
                        </button>
                    </div>
                </form>
            </section>

            <section className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">Ticket categories</h2>
                    <p className="text-sm text-gray-500">At least one ticket category is required before publishing the event.</p>
                </div>

                {data?.tickets?.length === 0 ? (
                    <p className="text-sm text-gray-500 bg-gray-50 rounded-xl p-4">No ticket categories yet. Add one below (e.g. General Pass, Student Pass, VIP).</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-gray-500 border-b">
                                <tr>
                                    <th className="py-2 pr-4">Category</th>
                                    <th className="py-2 pr-4">Capacity</th>
                                    <th className="py-2 pr-4">Registered</th>
                                    <th className="py-2 pr-4">Remaining</th>
                                    <th className="py-2 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {data?.tickets?.map((t) => (
                                    <tr key={t.id}>
                                        <td className="py-3 pr-4 font-medium text-gray-900">
                                            {editingId === t.id ? (
                                                <input
                                                    value={editForm.name}
                                                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                                    className="w-full rounded-lg border border-gray-300 px-2.5 py-1 text-sm"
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
                                                    className="w-24 rounded-lg border border-gray-300 px-2.5 py-1 text-sm"
                                                />
                                            ) : (
                                                t.quantity
                                            )}
                                        </td>
                                        <td className="py-3 pr-4 text-gray-600">{t.registered}</td>
                                        <td className="py-3 pr-4">
                                            <span className={`font-medium ${t.remaining === 0 ? "text-red-600" : "text-green-700"}`}>
                                                {t.remaining}
                                            </span>
                                        </td>
                                        <td className="py-3 text-right space-x-3">
                                            {editingId === t.id ? (
                                                <>
                                                    <button
                                                        type="button"
                                                        disabled={savingEdit}
                                                        onClick={() => handleUpdateTicket(t.id)}
                                                        className="text-indigo-600 font-medium hover:underline"
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setEditingId(null)}
                                                        className="text-gray-500 hover:text-gray-800"
                                                    >
                                                        Cancel
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => startEdit(t)}
                                                        className="text-indigo-600 font-medium hover:underline"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteTicket(t.id)}
                                                        disabled={t.registered > 0}
                                                        title={t.registered > 0 ? "Cannot delete a ticket that already has registrations" : "Delete ticket"}
                                                        className="text-gray-500 hover:text-red-600 disabled:opacity-40 disabled:cursor-not-allowed"
                                                    >
                                                        Delete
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

                <form onSubmit={handleAddTicket} className="pt-3 border-t flex flex-wrap items-end gap-3">
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-sm font-medium text-gray-700 mb-1">New category name</label>
                        <input
                            placeholder="e.g. General Admission"
                            value={newTicket.name}
                            onChange={(e) => setNewTicket({ ...newTicket, name: e.target.value })}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div className="w-36">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                        <input
                            type="number"
                            min="1"
                            value={newTicket.quantity}
                            onChange={(e) => setNewTicket({ ...newTicket, quantity: e.target.value })}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={addingTicket}
                        className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-60"
                    >
                        {addingTicket ? "Adding..." : "+ Add ticket"}
                    </button>
                </form>
            </section>
        </div>
    );
}
