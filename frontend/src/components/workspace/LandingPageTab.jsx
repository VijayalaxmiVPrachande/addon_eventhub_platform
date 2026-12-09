import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { imageUrl } from "../../utils/format";

const FONTS = ["Inter", "Plus Jakarta Sans", "Playfair Display", "Roboto", "Space Grotesk"];

const SECTION_META = {
    ABOUT: { label: "About the Event", defaultTitle: "About the Event", defaultContent: { body: "" } },
    SCHEDULE: { label: "Event Schedule", defaultTitle: "Schedule", defaultContent: { items: [{ time: "10:00 AM", title: "", description: "" }] } },
    SPEAKERS: { label: "Speakers / Guests", defaultTitle: "Speakers", defaultContent: { items: [{ name: "", role: "", bio: "", photoUrl: "" }] } },
    SPONSORS: { label: "Sponsors", defaultTitle: "Sponsors", defaultContent: { items: [{ name: "", logoUrl: "", website: "" }] } },
    VENUE: { label: "Venue Details", defaultTitle: "Venue & Directions", defaultContent: { address: "", mapLink: "", notes: "" } },
    FAQ: { label: "FAQs", defaultTitle: "Frequently Asked Questions", defaultContent: { items: [{ question: "", answer: "" }] } },
    CONTACT: { label: "Contact Information", defaultTitle: "Contact Us", defaultContent: { email: "", phone: "", website: "" } },
};

function SectionContentEditor({ type, content, onChange, onUploadImage }) {
    const updateItem = (idx, key, val) => {
        const items = [...(content.items || [])];
        items[idx] = { ...items[idx], [key]: val };
        onChange({ ...content, items });
    };

    const addItem = (emptyItem) => {
        onChange({ ...content, items: [...(content.items || []), emptyItem] });
    };

    const removeItem = (idx) => {
        onChange({ ...content, items: (content.items || []).filter((_, i) => i !== idx) });
    };

    if (type === "ABOUT") {
        return (
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">About text *</label>
                <textarea
                    rows={5}
                    value={content.body || ""}
                    onChange={(e) => onChange({ ...content, body: e.target.value })}
                    placeholder="Describe what makes this event special..."
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>
        );
    }

    if (type === "VENUE") {
        return (
            <div className="space-y-3">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address / Platform *</label>
                    <input
                        value={content.address || ""}
                        onChange={(e) => onChange({ ...content, address: e.target.value })}
                        placeholder="Auditorium Hall, Main Campus"
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Google Maps / Meeting link (optional)</label>
                    <input
                        value={content.mapLink || ""}
                        onChange={(e) => onChange({ ...content, mapLink: e.target.value })}
                        placeholder="https://maps.google.com/..."
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes (parking, entry gate, etc.)</label>
                    <textarea
                        rows={2}
                        value={content.notes || ""}
                        onChange={(e) => onChange({ ...content, notes: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />
                </div>
            </div>
        );
    }

    if (type === "CONTACT") {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                        type="email"
                        value={content.email || ""}
                        onChange={(e) => onChange({ ...content, email: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input
                        value={content.phone || ""}
                        onChange={(e) => onChange({ ...content, phone: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                    <input
                        value={content.website || ""}
                        onChange={(e) => onChange({ ...content, website: e.target.value })}
                        placeholder="https://..."
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />
                </div>
            </div>
        );
    }

    if (type === "SCHEDULE") {
        return (
            <div className="space-y-3">
                {(content.items || []).map((item, idx) => (
                    <div key={idx} className="rounded-xl border border-gray-200 p-3 space-y-2 bg-gray-50/50">
                        <div className="flex flex-wrap gap-2">
                            <input
                                placeholder="Time (e.g. 10:00 AM)"
                                value={item.time || ""}
                                onChange={(e) => updateItem(idx, "time", e.target.value)}
                                className="w-36 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
                            />
                            <input
                                placeholder="Session title *"
                                value={item.title || ""}
                                onChange={(e) => updateItem(idx, "title", e.target.value)}
                                className="flex-1 min-w-[180px] rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
                            />
                            {(content.items || []).length > 1 && (
                                <button type="button" onClick={() => removeItem(idx)} className="text-xs text-red-600 px-2">
                                    Remove
                                </button>
                            )}
                        </div>
                        <input
                            placeholder="Short description (optional)"
                            value={item.description || ""}
                            onChange={(e) => updateItem(idx, "description", e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
                        />
                    </div>
                ))}
                <button
                    type="button"
                    onClick={() => addItem({ time: "", title: "", description: "" })}
                    className="text-xs font-medium text-indigo-600 hover:underline"
                >
                    + Add schedule item
                </button>
            </div>
        );
    }

    if (type === "SPEAKERS") {
        return (
            <div className="space-y-3">
                {(content.items || []).map((item, idx) => (
                    <div key={idx} className="rounded-xl border border-gray-200 p-3 space-y-2 bg-gray-50/50">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                                placeholder="Speaker name *"
                                value={item.name || ""}
                                onChange={(e) => updateItem(idx, "name", e.target.value)}
                                className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
                            />
                            <input
                                placeholder="Role / Title (e.g. CTO at Acme)"
                                value={item.role || ""}
                                onChange={(e) => updateItem(idx, "role", e.target.value)}
                                className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
                            />
                        </div>
                        <textarea
                            rows={2}
                            placeholder="Short bio (optional)"
                            value={item.bio || ""}
                            onChange={(e) => updateItem(idx, "bio", e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                {item.photoUrl && (
                                    <img
                                        src={item.photoUrl.startsWith("/uploads/") ? imageUrl(item.photoUrl) : item.photoUrl}
                                        alt=""
                                        className="h-9 w-9 rounded-full object-cover border"
                                    />
                                )}
                                <label className="text-xs text-indigo-600 font-medium cursor-pointer hover:underline">
                                    Upload photo
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={async (e) => {
                                            const url = await onUploadImage(e.target.files[0]);
                                            if (url) updateItem(idx, "photoUrl", url);
                                        }}
                                    />
                                </label>
                            </div>
                            {(content.items || []).length > 1 && (
                                <button type="button" onClick={() => removeItem(idx)} className="text-xs text-red-600">
                                    Remove
                                </button>
                            )}
                        </div>
                    </div>
                ))}
                <button
                    type="button"
                    onClick={() => addItem({ name: "", role: "", bio: "", photoUrl: "" })}
                    className="text-xs font-medium text-indigo-600 hover:underline"
                >
                    + Add speaker
                </button>
            </div>
        );
    }

    if (type === "SPONSORS") {
        return (
            <div className="space-y-3">
                {(content.items || []).map((item, idx) => (
                    <div key={idx} className="rounded-xl border border-gray-200 p-3 space-y-2 bg-gray-50/50">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                                placeholder="Sponsor name *"
                                value={item.name || ""}
                                onChange={(e) => updateItem(idx, "name", e.target.value)}
                                className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
                            />
                            <input
                                placeholder="Website (https://...)"
                                value={item.website || ""}
                                onChange={(e) => updateItem(idx, "website", e.target.value)}
                                className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
                            />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                {item.logoUrl && (
                                    <img
                                        src={item.logoUrl.startsWith("/uploads/") ? imageUrl(item.logoUrl) : item.logoUrl}
                                        alt=""
                                        className="h-8 object-contain border rounded bg-white px-1"
                                    />
                                )}
                                <label className="text-xs text-indigo-600 font-medium cursor-pointer hover:underline">
                                    Upload logo
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={async (e) => {
                                            const url = await onUploadImage(e.target.files[0]);
                                            if (url) updateItem(idx, "logoUrl", url);
                                        }}
                                    />
                                </label>
                            </div>
                            {(content.items || []).length > 1 && (
                                <button type="button" onClick={() => removeItem(idx)} className="text-xs text-red-600">
                                    Remove
                                </button>
                            )}
                        </div>
                    </div>
                ))}
                <button
                    type="button"
                    onClick={() => addItem({ name: "", logoUrl: "", website: "" })}
                    className="text-xs font-medium text-indigo-600 hover:underline"
                >
                    + Add sponsor
                </button>
            </div>
        );
    }

    if (type === "FAQ") {
        return (
            <div className="space-y-3">
                {(content.items || []).map((item, idx) => (
                    <div key={idx} className="rounded-xl border border-gray-200 p-3 space-y-2 bg-gray-50/50">
                        <div className="flex items-center gap-2">
                            <input
                                placeholder="Question *"
                                value={item.question || ""}
                                onChange={(e) => updateItem(idx, "question", e.target.value)}
                                className="flex-1 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
                            />
                            {(content.items || []).length > 1 && (
                                <button type="button" onClick={() => removeItem(idx)} className="text-xs text-red-600">
                                    Remove
                                </button>
                            )}
                        </div>
                        <textarea
                            rows={2}
                            placeholder="Answer *"
                            value={item.answer || ""}
                            onChange={(e) => updateItem(idx, "answer", e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
                        />
                    </div>
                ))}
                <button
                    type="button"
                    onClick={() => addItem({ question: "", answer: "" })}
                    className="text-xs font-medium text-indigo-600 hover:underline"
                >
                    + Add FAQ
                </button>
            </div>
        );
    }

    return null;
}

export default function LandingPageTab({ eventId }) {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const [settings, setSettings] = useState({
        headline: "",
        tagline: "",
        highlights: [],
        template: "CLASSIC",
        primaryColor: "#4f46e5",
        fontFamily: "Inter",
    });
    const [newHighlight, setNewHighlight] = useState("");
    const [savingSettings, setSavingSettings] = useState(false);

    const [sections, setSections] = useState([]);
    const [editingSectionId, setEditingSectionId] = useState(null);
    const [sectionDraft, setSectionDraft] = useState(null);
    const [savingSection, setSavingSection] = useState(false);

    useEffect(() => {
        setLoading(true);
        api.get(`/api/events/${eventId}/page`)
            .then((res) => {
                const s = res.data.settings;
                setSettings({
                    headline: s.headline || "",
                    tagline: s.tagline || "",
                    highlights: s.highlights || [],
                    template: s.template || "CLASSIC",
                    primaryColor: s.primaryColor || "#4f46e5",
                    fontFamily: s.fontFamily || "Inter",
                });
                setSections(res.data.sections || []);
            })
            .catch((err) => setError(err.response?.data?.message || "Could not load landing page settings"))
            .finally(() => setLoading(false));
    }, [eventId]);

    const handleSaveSettings = async (e) => {
        e.preventDefault();
        setError("");
        setNotice("");
        setSavingSettings(true);
        try {
            const res = await api.put(`/api/events/${eventId}/page`, settings);
            setSections(res.data.sections || []);
            setNotice("Page appearance and header saved.");
        } catch (err) {
            setError(err.response?.data?.message || "Could not save page settings");
        } finally {
            setSavingSettings(false);
        }
    };

    const addHighlight = () => {
        const t = newHighlight.trim();
        if (!t || settings.highlights.length >= 10) return;
        setSettings({ ...settings, highlights: [...settings.highlights, t] });
        setNewHighlight("");
    };

    const removeHighlight = (idx) => {
        setSettings({ ...settings, highlights: settings.highlights.filter((_, i) => i !== idx) });
    };

    const startAddSection = (type) => {
        const meta = SECTION_META[type];
        setEditingSectionId("NEW");
        setSectionDraft({
            type,
            title: meta.defaultTitle,
            content: JSON.parse(JSON.stringify(meta.defaultContent)),
            visible: true,
        });
        setError("");
        setNotice("");
    };

    const startEditSection = (sec) => {
        setEditingSectionId(sec.id);
        setSectionDraft({
            type: sec.type,
            title: sec.title,
            content: JSON.parse(JSON.stringify(sec.content || {})),
            visible: sec.visible,
        });
        setError("");
        setNotice("");
    };

    const handleSaveSection = async (e) => {
        e.preventDefault();
        setError("");
        setNotice("");
        setSavingSection(true);
        try {
            const res = editingSectionId === "NEW"
                ? await api.post(`/api/events/${eventId}/sections`, sectionDraft)
                : await api.put(`/api/events/${eventId}/sections/${editingSectionId}`, sectionDraft);
            setSections(res.data);
            setEditingSectionId(null);
            setSectionDraft(null);
            setNotice("Section saved.");
        } catch (err) {
            setError(err.response?.data?.message || "Could not save section");
        } finally {
            setSavingSection(false);
        }
    };

    const toggleVisibility = async (sectionId) => {
        setError("");
        try {
            const res = await api.patch(`/api/events/${eventId}/sections/${sectionId}/visibility`);
            setSections(res.data);
        } catch (err) {
            setError(err.response?.data?.message || "Could not update visibility");
        }
    };

    const deleteSection = async (sectionId) => {
        setError("");
        try {
            const res = await api.delete(`/api/events/${eventId}/sections/${sectionId}`);
            setSections(res.data);
            if (editingSectionId === sectionId) {
                setEditingSectionId(null);
                setSectionDraft(null);
            }
            setNotice("Section deleted.");
        } catch (err) {
            setError(err.response?.data?.message || "Could not delete section");
        }
    };

    const moveSection = async (index, dir) => {
        const target = index + dir;
        if (target < 0 || target >= sections.length) return;
        const next = [...sections];
        const [item] = next.splice(index, 1);
        next.splice(target, 0, item);
        setSections(next);
        try {
            const res = await api.put(`/api/events/${eventId}/sections/reorder`, {
                ids: next.map((s) => s.id),
            });
            setSections(res.data);
        } catch (err) {
            setError(err.response?.data?.message || "Could not reorder sections");
        }
    };

    const handleUploadImage = async (file) => {
        if (!file) return null;
        const formData = new FormData();
        formData.append("file", file);
        try {
            const res = await api.post(`/api/events/${eventId}/sections/image`, formData);
            return res.data.url;
        } catch (err) {
            setError(err.response?.data?.message || "Could not upload image");
            return null;
        }
    };

    if (loading) return <p className="text-gray-500">Loading landing page builder...</p>;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl shadow-sm p-4">
                <div>
                    <h2 className="font-semibold text-gray-900">Landing page builder</h2>
                    <p className="text-xs text-gray-500">Customize your event hero, theme, and content sections.</p>
                </div>
                <Link
                    to={`/events/${eventId}/preview`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700"
                >
                    Preview page ↗
                </Link>
            </div>

            {error && <div className="rounded-lg bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}
            {notice && <div className="rounded-lg bg-green-50 text-green-700 px-4 py-3 text-sm">{notice}</div>}

            <section className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Header & appearance</h3>
                <form onSubmit={handleSaveSettings} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Custom headline (optional)</label>
                            <input
                                value={settings.headline}
                                onChange={(e) => setSettings({ ...settings, headline: e.target.value })}
                                placeholder="Defaults to event name if blank"
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Tagline (optional)</label>
                            <input
                                value={settings.tagline}
                                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                                placeholder="One-line pitch for visitors"
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Event highlights</label>
                        <div className="flex gap-2">
                            <input
                                value={newHighlight}
                                onChange={(e) => setNewHighlight(e.target.value)}
                                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addHighlight(); } }}
                                placeholder="e.g. Free Lunch, Certificates, 500+ Attendees"
                                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
                            />
                            <button type="button" onClick={addHighlight} className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-gray-50">
                                Add
                            </button>
                        </div>
                        {settings.highlights.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                                {settings.highlights.map((h, i) => (
                                    <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 text-indigo-700 px-3 py-1 text-xs font-medium">
                                        {h}
                                        <button type="button" onClick={() => removeHighlight(i)} className="hover:text-red-600">×</button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Template</label>
                            <select
                                value={settings.template}
                                onChange={(e) => setSettings({ ...settings, template: e.target.value })}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                            >
                                <option value="CLASSIC">Classic (Clean white header)</option>
                                <option value="MODERN">Modern (Bold colored hero)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Accent color</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="color"
                                    value={settings.primaryColor}
                                    onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                                    className="h-9 w-12 rounded border border-gray-300 cursor-pointer"
                                />
                                <input
                                    value={settings.primaryColor}
                                    onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Font family</label>
                            <select
                                value={settings.fontFamily}
                                onChange={(e) => setSettings({ ...settings, fontFamily: e.target.value })}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                            >
                                {FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={savingSettings}
                            className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-60"
                        >
                            {savingSettings ? "Saving..." : "Save appearance"}
                        </button>
                    </div>
                </form>
            </section>

            <section className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">Page sections</h3>
                    <p className="text-xs text-gray-500">Add sections to build your event page, then reorder or toggle visibility.</p>
                </div>

                <div className="flex flex-wrap gap-2">
                    {Object.entries(SECTION_META).map(([type, meta]) => (
                        <button
                            key={type}
                            type="button"
                            onClick={() => startAddSection(type)}
                            className="rounded-full border border-indigo-200 bg-indigo-50 text-indigo-700 px-3 py-1 text-xs font-medium hover:bg-indigo-100"
                        >
                            + {meta.label}
                        </button>
                    ))}
                </div>

                {sectionDraft && (
                    <form onSubmit={handleSaveSection} className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/20 p-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <h4 className="font-semibold text-gray-900">
                                {editingSectionId === "NEW" ? `Add ${SECTION_META[sectionDraft.type].label}` : `Edit ${SECTION_META[sectionDraft.type].label}`}
                            </h4>
                            <button
                                type="button"
                                onClick={() => { setEditingSectionId(null); setSectionDraft(null); }}
                                className="text-xs text-gray-500 hover:text-gray-900"
                            >
                                Close
                            </button>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Section heading *</label>
                            <input
                                value={sectionDraft.title}
                                onChange={(e) => setSectionDraft({ ...sectionDraft, title: e.target.value })}
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
                            />
                        </div>
                        <SectionContentEditor
                            type={sectionDraft.type}
                            content={sectionDraft.content}
                            onChange={(content) => setSectionDraft({ ...sectionDraft, content })}
                            onUploadImage={handleUploadImage}
                        />
                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => { setEditingSectionId(null); setSectionDraft(null); }}
                                className="text-sm text-gray-600 hover:text-gray-900"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={savingSection}
                                className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-60"
                            >
                                {savingSection ? "Saving..." : "Save section"}
                            </button>
                        </div>
                    </form>
                )}

                {sections.length === 0 ? (
                    <p className="text-sm text-gray-500 bg-gray-50 rounded-xl p-4">
                        No sections added yet. Use the buttons above to add About, Schedule, Speakers, Sponsors, Venue, FAQs, or Contact.
                    </p>
                ) : (
                    <ul className="divide-y">
                        {sections.map((sec, idx) => (
                            <li key={sec.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="text-xs font-medium bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">
                                        {sec.type}
                                    </span>
                                    <span className={`font-medium truncate ${sec.visible ? "text-gray-900" : "text-gray-400 line-through"}`}>
                                        {sec.title}
                                    </span>
                                    {!sec.visible && <span className="text-xs text-gray-400">(Hidden)</span>}
                                </div>
                                <div className="flex items-center gap-2 text-xs">
                                    <button
                                        type="button"
                                        disabled={idx === 0}
                                        onClick={() => moveSection(idx, -1)}
                                        className="px-2 py-1 rounded border text-gray-600 hover:bg-gray-50 disabled:opacity-30"
                                    >
                                        ↑
                                    </button>
                                    <button
                                        type="button"
                                        disabled={idx === sections.length - 1}
                                        onClick={() => moveSection(idx, 1)}
                                        className="px-2 py-1 rounded border text-gray-600 hover:bg-gray-50 disabled:opacity-30"
                                    >
                                        ↓
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => toggleVisibility(sec.id)}
                                        className="px-2 py-1 rounded border text-gray-600 hover:bg-gray-50"
                                    >
                                        {sec.visible ? "Hide" : "Show"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => startEditSection(sec)}
                                        className="text-indigo-600 font-medium hover:underline px-1"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => deleteSection(sec.id)}
                                        className="text-gray-500 hover:text-red-600 px-1"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}
