import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import api from "../../api/axios";
import { Alert, Badge, Button, Card, TableSkeleton } from "../ui";

const FIELD_TYPES = [
    { value: "TEXT", label: "Short text" },
    { value: "TEXTAREA", label: "Long text" },
    { value: "EMAIL", label: "Email" },
    { value: "PHONE", label: "Phone" },
    { value: "NUMBER", label: "Number" },
    { value: "DROPDOWN", label: "Dropdown" },
    { value: "RADIO", label: "Radio buttons" },
    { value: "CHECKBOX", label: "Checkboxes" },
    { value: "DATE", label: "Date" },
];

const PRESETS = [
    { label: "Phone Number", type: "PHONE", required: true, options: [] },
    { label: "College / University", type: "TEXT", required: true, options: [] },
    { label: "Course / Branch", type: "TEXT", required: false, options: [] },
    { label: "Year of Study", type: "DROPDOWN", required: false, options: ["1st Year", "2nd Year", "3rd Year", "4th Year", "Postgraduate"] },
    { label: "Company / Organization", type: "TEXT", required: false, options: [] },
    { label: "Designation", type: "TEXT", required: false, options: [] },
    { label: "Age", type: "NUMBER", required: false, options: [] },
    { label: "Gender", type: "RADIO", required: false, options: ["Male", "Female", "Other", "Prefer not to say"] },
    { label: "Address", type: "TEXTAREA", required: false, options: [] },
];

const TYPES_WITH_OPTIONS = new Set(["DROPDOWN", "RADIO", "CHECKBOX"]);

const emptyDraft = {
    label: "",
    type: "TEXT",
    required: false,
    options: ["", ""],
};

export default function FormBuilderTab({ eventId }) {
    const [fields, setFields] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [draft, setDraft] = useState(emptyDraft);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        api.get(`/api/events/${eventId}/form-fields`)
            .then((res) => setFields(res.data))
            .catch((err) => setError(err.response?.data?.message || "Could not load form fields"))
            .finally(() => setLoading(false));
    }, [eventId]);

    const resetDraft = () => {
        setEditingId(null);
        setDraft(emptyDraft);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setNotice("");
        if (!draft.label.trim()) {
            setError("Field label is required.");
            return;
        }
        const needsOptions = TYPES_WITH_OPTIONS.has(draft.type);
        const cleanedOptions = needsOptions
            ? draft.options.map((o) => o.trim()).filter(Boolean)
            : [];
        const minOptions = draft.type === "CHECKBOX" ? 1 : 2;
        if (needsOptions && cleanedOptions.length < minOptions) {
            setError(`Please provide at least ${minOptions} non-empty option${minOptions > 1 ? "s" : ""}.`);
            return;
        }

        setSaving(true);
        try {
            const payload = {
                label: draft.label.trim(),
                type: draft.type,
                required: draft.required,
                options: cleanedOptions,
            };
            const res = editingId
                ? await api.put(`/api/events/${eventId}/form-fields/${editingId}`, payload)
                : await api.post(`/api/events/${eventId}/form-fields`, payload);
            setFields(res.data);
            setNotice(editingId ? "Field updated." : "Field added.");
            resetDraft();
        } catch (err) {
            setError(err.response?.data?.message || "Could not save field");
        } finally {
            setSaving(false);
        }
    };

    const handleQuickAdd = async (preset) => {
        setError("");
        setNotice("");
        setSaving(true);
        try {
            const res = await api.post(`/api/events/${eventId}/form-fields`, preset);
            setFields(res.data);
            setNotice(`Added "${preset.label}".`);
        } catch (err) {
            setError(err.response?.data?.message || "Could not add preset field");
        } finally {
            setSaving(false);
        }
    };

    const startEdit = (field) => {
        setEditingId(field.id);
        setDraft({
            label: field.label,
            type: field.type,
            required: field.required,
            options: field.options?.length ? [...field.options] : ["", ""],
        });
        setError("");
        setNotice("");
    };

    const handleDelete = async (fieldId) => {
        setError("");
        setNotice("");
        try {
            const res = await api.delete(`/api/events/${eventId}/form-fields/${fieldId}`);
            setFields(res.data);
            if (editingId === fieldId) resetDraft();
            setNotice("Field removed.");
        } catch (err) {
            setError(err.response?.data?.message || "Could not delete field");
        }
    };

    const moveField = async (index, dir) => {
        const target = index + dir;
        if (target < 0 || target >= fields.length) return;
        const next = [...fields];
        const [item] = next.splice(index, 1);
        next.splice(target, 0, item);
        setFields(next);
        try {
            const res = await api.put(`/api/events/${eventId}/form-fields/reorder`, {
                ids: next.map((f) => f.id),
            });
            setFields(res.data);
        } catch (err) {
            setError(err.response?.data?.message || "Could not reorder fields");
        }
    };

    const updateOption = (idx, val) => {
        const next = [...draft.options];
        next[idx] = val;
        setDraft({ ...draft, options: next });
    };

    const addOption = () => setDraft({ ...draft, options: [...draft.options, ""] });
    const removeOption = (idx) => setDraft({ ...draft, options: draft.options.filter((_, i) => i !== idx) });

    if (loading) return <TableSkeleton rows={5} />;

    return (
        <div className="space-y-6">
            {error && <Alert variant="error">{error}</Alert>}
            {notice && <Alert variant="success">{notice}</Alert>}

            <Card className="space-y-3">
                <div>
                    <h2 className="font-semibold text-slate-900">Quick-add common fields</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Full Name and Email are always collected automatically.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {PRESETS.map((p) => (
                        <button
                            key={p.label}
                            type="button"
                            disabled={saving}
                            onClick={() => handleQuickAdd(p)}
                            className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 text-indigo-700 px-3 py-1.5 text-xs font-medium hover:bg-indigo-100 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                            <Plus className="h-3 w-3" />
                            {p.label}
                        </button>
                    ))}
                </div>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <div className="space-y-6">
                    <Card className="space-y-4">
                        <h2 className="text-lg font-semibold text-slate-900">
                            {editingId ? "Edit field" : "Add custom field"}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="ff-label" className="block text-sm font-medium text-slate-700 mb-1">Field label *</label>
                                <input
                                    id="ff-label"
                                    placeholder="e.g. T-shirt size"
                                    value={draft.label}
                                    onChange={(e) => setDraft({ ...draft, label: e.target.value })}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                                <div>
                                    <label htmlFor="ff-type" className="block text-sm font-medium text-slate-700 mb-1">Field type</label>
                                    <select
                                        id="ff-type"
                                        value={draft.type}
                                        onChange={(e) => setDraft({ ...draft, type: e.target.value })}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                                    >
                                        {FIELD_TYPES.map((t) => (
                                            <option key={t.value} value={t.value}>{t.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 pt-5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={draft.required}
                                        onChange={(e) => setDraft({ ...draft, required: e.target.checked })}
                                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    Required field
                                </label>
                            </div>

                            {TYPES_WITH_OPTIONS.has(draft.type) && (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm font-medium text-slate-700">Options</label>
                                        <button type="button" onClick={addOption} className="text-xs text-indigo-600 font-medium hover:underline cursor-pointer">
                                            + Add option
                                        </button>
                                    </div>
                                    <div className="space-y-2">
                                        {draft.options.map((opt, idx) => (
                                            <div key={idx} className="flex items-center gap-2">
                                                <input
                                                    placeholder={`Option ${idx + 1}`}
                                                    value={opt}
                                                    onChange={(e) => updateOption(idx, e.target.value)}
                                                    className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                                                />
                                                {draft.options.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeOption(idx)}
                                                        className="text-xs text-slate-400 hover:text-red-600 px-1 cursor-pointer"
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center gap-3 pt-1">
                                <Button type="submit" loading={saving}>
                                    {saving ? "Saving..." : editingId ? "Update field" : "Add field"}
                                </Button>
                                {editingId && (
                                    <Button type="button" variant="ghost" onClick={resetDraft}>
                                        Cancel
                                    </Button>
                                )}
                            </div>
                        </form>
                    </Card>

                    <Card className="space-y-3">
                        <h2 className="text-lg font-semibold text-slate-900">Configured fields ({fields.length})</h2>
                        {fields.length === 0 ? (
                            <p className="text-sm text-slate-500">No custom fields added yet. Visitors will only be asked for Full Name and Email.</p>
                        ) : (
                            <ul className="divide-y divide-slate-100">
                                {fields.map((f, i) => (
                                    <li key={f.id} className="py-3 flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-medium text-slate-900">{f.label}</span>
                                                <Badge variant="neutral">
                                                    {FIELD_TYPES.find((t) => t.value === f.type)?.label || f.type}
                                                </Badge>
                                                {f.required && <Badge variant="danger">Required</Badge>}
                                            </div>
                                            {f.options?.length > 0 && (
                                                <p className="text-xs text-slate-500 mt-1 truncate">
                                                    Options: {f.options.join(", ")}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1 shrink-0 text-xs">
                                            <button
                                                type="button"
                                                disabled={i === 0}
                                                onClick={() => moveField(i, -1)}
                                                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                                                title="Move up"
                                                aria-label="Move up"
                                            >
                                                <ArrowUp className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                disabled={i === fields.length - 1}
                                                onClick={() => moveField(i, 1)}
                                                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                                                title="Move down"
                                                aria-label="Move down"
                                            >
                                                <ArrowDown className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => startEdit(f)}
                                                className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                                                title="Edit field"
                                                aria-label="Edit field"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(f.id)}
                                                className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                                title="Delete field"
                                                aria-label="Delete field"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Card>
                </div>

                <Card className="space-y-4">
                    <div className="border-b border-slate-100 pb-3">
                        <h2 className="text-lg font-semibold text-slate-900">Live form preview</h2>
                        <p className="text-xs text-slate-500">This is how the registration form will appear on your public event page.</p>
                    </div>
                    <div className="space-y-4 pointer-events-none opacity-90">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
                            <input disabled placeholder="Jane Doe" className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Email *</label>
                            <input disabled placeholder="jane@example.com" className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm" />
                        </div>
                        {fields.map((f) => (
                            <div key={f.id}>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    {f.label} {f.required ? "*" : ""}
                                </label>
                                {f.type === "TEXTAREA" ? (
                                    <textarea disabled rows={2} className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm" />
                                ) : f.type === "DROPDOWN" ? (
                                    <select disabled className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm">
                                        <option>Select {f.label}...</option>
                                        {f.options?.map((o) => <option key={o}>{o}</option>)}
                                    </select>
                                ) : f.type === "RADIO" ? (
                                    <div className="space-y-1">
                                        {f.options?.map((o) => (
                                            <label key={o} className="flex items-center gap-2 text-sm text-slate-700">
                                                <input type="radio" disabled /> {o}
                                            </label>
                                        ))}
                                    </div>
                                ) : f.type === "CHECKBOX" ? (
                                    <div className="space-y-1">
                                        {f.options?.map((o) => (
                                            <label key={o} className="flex items-center gap-2 text-sm text-slate-700">
                                                <input type="checkbox" disabled /> {o}
                                            </label>
                                        ))}
                                    </div>
                                ) : (
                                    <input
                                        disabled
                                        type={f.type === "DATE" ? "date" : f.type === "NUMBER" ? "number" : "text"}
                                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
        </div>
    );
}
