import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { imageUrl } from "../utils/format";

const CATEGORIES = ["Technology", "Business", "Education", "Cultural", "Sports", "Workshop", "Other"];
const STEPS = ["Basics", "Date & venue", "Organizer", "Media"];

const emptyForm = {
    name: "", description: "", category: "Technology",
    eventDate: "", startTime: "", endTime: "", mode: "OFFLINE", venue: "",
    organizerName: "", contactEmail: "", contactPhone: "",
};

export default function EventForm({ embeddedId, onSaved } = {}) {
    const params = useParams();
    const id = embeddedId ?? params.id;
    const navigate = useNavigate();
    const [eventId, setEventId] = useState(id || null);
    const [step, setStep] = useState(0);
    const [form, setForm] = useState(emptyForm);
    const [banner, setBanner] = useState(null);
    const [logo, setLogo] = useState(null);
    const [existing, setExisting] = useState({ banner: null, logo: null });
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(!!id);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!id) return;
        api.get(`/api/events/${id}`)
            .then((res) => {
                const e = res.data;
                setForm({
                    name: e.name, description: e.description, category: e.category,
                    eventDate: e.eventDate, startTime: e.startTime.slice(0, 5), endTime: e.endTime.slice(0, 5),
                    mode: e.mode, venue: e.venue, organizerName: e.organizerName,
                    contactEmail: e.contactEmail, contactPhone: e.contactPhone,
                });
                setExisting({ banner: e.bannerUrl, logo: e.logoUrl });
            })
            .catch((err) => setMessage(err.response?.data?.message || "Could not load the event"))
            .finally(() => setLoading(false));
    }, [id]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const validateStep = (s) => {
        const e = {};
        if (s === 0) {
            if (!form.name.trim()) e.name = "Event name is required";
            if (!form.description.trim()) e.description = "Description is required";
        }
        if (s === 1) {
            const today = new Date().toISOString().slice(0, 10);
            if (!form.eventDate) e.eventDate = "Event date is required";
            else if (!id && form.eventDate < today) e.eventDate = "Date cannot be in the past";
            if (!form.startTime) e.startTime = "Start time is required";
            if (!form.endTime) e.endTime = "End time is required";
            else if (form.startTime && form.endTime <= form.startTime) e.endTime = "End time must be after start time";
            if (!form.venue.trim()) e.venue = form.mode === "ONLINE" ? "Meeting link is required" : "Venue is required";
        }
        if (s === 2) {
            if (!form.organizerName.trim()) e.organizerName = "Organizer name is required";
            if (!/^\S+@\S+\.\S+$/.test(form.contactEmail)) e.contactEmail = "Enter a valid email";
            if (!/^\+?[0-9]{10,15}$/.test(form.contactPhone)) e.contactPhone = "Phone must be 10-15 digits";
        }
        return e;
    };

    const next = () => {
        const e = validateStep(step);
        setErrors(e);
        if (Object.keys(e).length === 0) setStep(step + 1);
    };

    const pickImage = (file, setter, field) => {
        if (!file) return;
        if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
            setErrors({ ...errors, [field]: "Only PNG, JPG, WEBP or GIF images" });
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setErrors({ ...errors, [field]: "Image must be under 5MB" });
            return;
        }
        setErrors({ ...errors, [field]: undefined });
        setter(file);
    };

    const upload = async (path, file) => {
        const data = new FormData();
        data.append("file", file);
        await api.post(path, data);
    };

    const handleSave = async () => {
        setMessage("");
        for (let s = 0; s < 3; s++) {
            const e = validateStep(s);
            if (Object.keys(e).length) {
                setErrors(e);
                setStep(s);
                return;
            }
        }
        setSaving(true);
        try {
            let savedId = eventId;
            if (savedId) {
                await api.put(`/api/events/${savedId}`, form);
            } else {
                const res = await api.post("/api/events", form);
                savedId = res.data.id;
                setEventId(savedId); // a retry after an upload failure updates instead of duplicating
            }
            if (banner) await upload(`/api/events/${savedId}/banner`, banner);
            if (logo) await upload(`/api/events/${savedId}/logo`, logo);
            if (onSaved) {
                onSaved(savedId);
            } else {
                navigate(`/events/${savedId}`);
            }
        } catch (err) {
            const body = err.response?.data;
            if (body?.errors) {
                setErrors(body.errors);
                setStep(0);
            }
            setMessage(body?.message || "Could not save the event. Try again.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <p className="text-gray-500">Loading event...</p>;

    const inputClass = (f) =>
        `w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 ${errors[f] ? "border-red-500" : "border-gray-300"
        }`;
    const err = (f) => errors[f] && <p className="text-xs text-red-600 mt-1">{errors[f]}</p>;

    return (
        <div className={embeddedId ? "max-w-2xl space-y-6" : "max-w-2xl mx-auto space-y-6"}>
            {!embeddedId && (
                <h1 className="text-2xl font-bold text-gray-900">{id ? "Edit event" : "Create event"}</h1>
            )}

            <ol className="flex items-center gap-2">
                {STEPS.map((label, i) => (
                    <li key={label} className="flex-1">
                        <div className={`h-1.5 rounded-full ${i <= step ? "bg-indigo-600" : "bg-gray-200"}`} />
                        <p className={`text-xs mt-1 ${i === step ? "text-indigo-700 font-medium" : "text-gray-500"}`}>
                            {i + 1}. {label}
                        </p>
                    </li>
                ))}
            </ol>

            <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
                {message && <div className="rounded-lg bg-red-50 text-red-700 text-sm px-3 py-2">{message}</div>}

                {step === 0 && (
                    <>
                        <div>
                            <label className="block text-sm font-medium mb-1">Event name *</label>
                            <input name="name" value={form.name} onChange={handleChange} className={inputClass("name")} />
                            {err("name")}
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Category *</label>
                            <select name="category" value={form.category} onChange={handleChange} className={inputClass("category")}>
                                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                            </select>
                            {err("category")}
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Description *</label>
                            <textarea name="description" rows={5} value={form.description} onChange={handleChange}
                                className={inputClass("description")} />
                            {err("description")}
                        </div>
                    </>
                )}

                {step === 1 && (
                    <>
                        <div>
                            <label className="block text-sm font-medium mb-1">Event date *</label>
                            <input type="date" name="eventDate" value={form.eventDate} onChange={handleChange}
                                className={inputClass("eventDate")} />
                            {err("eventDate")}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Start time *</label>
                                <input type="time" name="startTime" value={form.startTime} onChange={handleChange}
                                    className={inputClass("startTime")} />
                                {err("startTime")}
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">End time *</label>
                                <input type="time" name="endTime" value={form.endTime} onChange={handleChange}
                                    className={inputClass("endTime")} />
                                {err("endTime")}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Mode *</label>
                            <div className="flex gap-6 text-sm">
                                {["OFFLINE", "ONLINE"].map((m) => (
                                    <label key={m} className="flex items-center gap-2">
                                        <input type="radio" name="mode" value={m} checked={form.mode === m} onChange={handleChange} />
                                        {m === "OFFLINE" ? "Offline (in person)" : "Online"}
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">
                                {form.mode === "ONLINE" ? "Meeting link *" : "Venue / location *"}
                            </label>
                            <input name="venue" value={form.venue} onChange={handleChange} className={inputClass("venue")} />
                            {err("venue")}
                        </div>
                    </>
                )}

                {step === 2 && (
                    <>
                        <div>
                            <label className="block text-sm font-medium mb-1">Organizer name *</label>
                            <input name="organizerName" value={form.organizerName} onChange={handleChange}
                                className={inputClass("organizerName")} />
                            {err("organizerName")}
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Contact email *</label>
                            <input type="email" name="contactEmail" value={form.contactEmail} onChange={handleChange}
                                className={inputClass("contactEmail")} />
                            {err("contactEmail")}
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Contact phone *</label>
                            <input name="contactPhone" value={form.contactPhone} onChange={handleChange}
                                className={inputClass("contactPhone")} />
                            {err("contactPhone")}
                        </div>
                    </>
                )}

                {step === 3 && (
                    <>
                        <div>
                            <label className="block text-sm font-medium mb-1">Event banner (optional)</label>
                            <input type="file" accept="image/*" className="block w-full text-sm"
                                onChange={(e) => pickImage(e.target.files[0], setBanner, "banner")} />
                            {err("banner")}
                            {(banner || existing.banner) && (
                                <img src={banner ? URL.createObjectURL(banner) : imageUrl(existing.banner)}
                                    alt="Banner preview" className="mt-2 h-32 w-full rounded-lg object-cover border" />
                            )}
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Event logo (optional)</label>
                            <input type="file" accept="image/*" className="block w-full text-sm"
                                onChange={(e) => pickImage(e.target.files[0], setLogo, "logo")} />
                            {err("logo")}
                            {(logo || existing.logo) && (
                                <img src={logo ? URL.createObjectURL(logo) : imageUrl(existing.logo)}
                                    alt="Logo preview" className="mt-2 h-20 w-20 rounded-lg object-cover border" />
                            )}
                        </div>
                    </>
                )}

                <div className="flex items-center justify-between pt-2">
                    <button type="button" onClick={() => (step === 0 ? navigate("/events") : setStep(step - 1))}
                        className="text-sm text-gray-600 hover:text-gray-900">
                        {step === 0 ? "Cancel" : "Back"}
                    </button>
                    {step < STEPS.length - 1 ? (
                        <button type="button" onClick={next}
                            className="rounded-lg bg-indigo-600 text-white px-5 py-2 text-sm font-medium hover:bg-indigo-700">
                            Next
                        </button>
                    ) : (
                        <button type="button" onClick={handleSave} disabled={saving}
                            className="rounded-lg bg-indigo-600 text-white px-5 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-60">
                            {saving ? "Saving..." : "Save event"}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}