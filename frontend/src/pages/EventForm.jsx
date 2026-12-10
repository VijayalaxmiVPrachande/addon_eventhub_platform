import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Check, ImagePlus } from "lucide-react";
import api from "../api/axios";
import { Alert, Button, Card, Skeleton } from "../components/ui";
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

    if (loading) {
        return (
            <div className="max-w-2xl mx-auto space-y-4">
                <Skeleton className="h-8 w-44" />
                <Skeleton className="h-72 rounded-2xl" />
            </div>
        );
    }

    const inputClass = (f) =>
        `w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
            errors[f] ? "border-red-500" : "border-slate-300"
        }`;
    const err = (f) => errors[f] && <p className="text-xs text-red-600 mt-1">{errors[f]}</p>;

    return (
        <div className={embeddedId ? "max-w-2xl space-y-6" : "max-w-2xl mx-auto space-y-6"}>
            {!embeddedId && (
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                        {id ? "Edit event" : "Create event"}
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">Fill in the core details below to set up your event workspace.</p>
                </div>
            )}

            <ol className="grid grid-cols-4 gap-2">
                {STEPS.map((label, i) => {
                    const done = i < step;
                    const current = i === step;
                    return (
                        <li key={label}>
                            <button
                                type="button"
                                onClick={() => i < step && setStep(i)}
                                className="w-full text-left group"
                            >
                                <div className={`h-1.5 rounded-full transition-colors ${done || current ? "bg-indigo-600" : "bg-slate-200"}`} />
                                <p className={`text-xs mt-1.5 inline-flex items-center gap-1 ${
                                    current ? "text-indigo-700 font-semibold" : done ? "text-slate-700 font-medium" : "text-slate-400"
                                }`}>
                                    {done && <Check className="h-3 w-3 text-indigo-600" />}
                                    <span>{i + 1}. {label}</span>
                                </p>
                            </button>
                        </li>
                    );
                })}
            </ol>

            <Card className="space-y-5">
                {message && <Alert variant="error">{message}</Alert>}

                {step === 0 && (
                    <>
                        <div>
                            <label htmlFor="ev-name" className="block text-sm font-medium text-slate-700 mb-1">Event name *</label>
                            <input id="ev-name" name="name" value={form.name} onChange={handleChange} placeholder="TechFest 2027" className={inputClass("name")} />
                            {err("name")}
                        </div>
                        <div>
                            <label htmlFor="ev-cat" className="block text-sm font-medium text-slate-700 mb-1">Category *</label>
                            <select id="ev-cat" name="category" value={form.category} onChange={handleChange} className={inputClass("category")}>
                                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="ev-desc" className="block text-sm font-medium text-slate-700 mb-1">Description *</label>
                            <textarea id="ev-desc" name="description" rows={4} value={form.description} onChange={handleChange} placeholder="What is this event about?" className={inputClass("description")} />
                            {err("description")}
                        </div>
                    </>
                )}

                {step === 1 && (
                    <>
                        <div>
                            <label htmlFor="ev-date" className="block text-sm font-medium text-slate-700 mb-1">Event date *</label>
                            <input id="ev-date" type="date" name="eventDate" value={form.eventDate} onChange={handleChange} className={inputClass("eventDate")} />
                            {err("eventDate")}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="ev-start" className="block text-sm font-medium text-slate-700 mb-1">Start time *</label>
                                <input id="ev-start" type="time" name="startTime" value={form.startTime} onChange={handleChange} className={inputClass("startTime")} />
                                {err("startTime")}
                            </div>
                            <div>
                                <label htmlFor="ev-end" className="block text-sm font-medium text-slate-700 mb-1">End time *</label>
                                <input id="ev-end" type="time" name="endTime" value={form.endTime} onChange={handleChange} className={inputClass("endTime")} />
                                {err("endTime")}
                            </div>
                        </div>
                        <div>
                            <label htmlFor="ev-mode" className="block text-sm font-medium text-slate-700 mb-1">Mode *</label>
                            <select id="ev-mode" name="mode" value={form.mode} onChange={handleChange} className={inputClass("mode")}>
                                <option value="OFFLINE">Offline (In-person)</option>
                                <option value="ONLINE">Online</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="ev-venue" className="block text-sm font-medium text-slate-700 mb-1">
                                {form.mode === "ONLINE" ? "Meeting link *" : "Venue / Location *"}
                            </label>
                            <input id="ev-venue" name="venue" value={form.venue} onChange={handleChange} placeholder={form.mode === "ONLINE" ? "https://meet.google.com/..." : "Main Auditorium"} className={inputClass("venue")} />
                            {err("venue")}
                        </div>
                    </>
                )}

                {step === 2 && (
                    <>
                        <div>
                            <label htmlFor="ev-org" className="block text-sm font-medium text-slate-700 mb-1">Organizer name *</label>
                            <input id="ev-org" name="organizerName" value={form.organizerName} onChange={handleChange} className={inputClass("organizerName")} />
                            {err("organizerName")}
                        </div>
                        <div>
                            <label htmlFor="ev-email" className="block text-sm font-medium text-slate-700 mb-1">Contact email *</label>
                            <input id="ev-email" type="email" name="contactEmail" value={form.contactEmail} onChange={handleChange} className={inputClass("contactEmail")} />
                            {err("contactEmail")}
                        </div>
                        <div>
                            <label htmlFor="ev-phone" className="block text-sm font-medium text-slate-700 mb-1">Contact phone *</label>
                            <input id="ev-phone" name="contactPhone" value={form.contactPhone} onChange={handleChange} className={inputClass("contactPhone")} />
                            {err("contactPhone")}
                        </div>
                    </>
                )}

                {step === 3 && (
                    <div className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Event banner (optional)</label>
                            <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 cursor-pointer hover:border-indigo-400 transition-colors">
                                {(banner || existing.banner) ? (
                                    <img
                                        src={banner ? URL.createObjectURL(banner) : imageUrl(existing.banner)}
                                        alt="Banner preview"
                                        className="h-36 w-full rounded-lg object-cover"
                                    />
                                ) : (
                                    <div className="py-4 text-center space-y-1 text-slate-500">
                                        <ImagePlus className="h-6 w-6 mx-auto text-slate-400" />
                                        <p className="text-xs font-medium">Click to upload banner (PNG, JPG, WEBP, GIF · max 5MB)</p>
                                    </div>
                                )}
                                <input type="file" accept="image/*" className="hidden" onChange={(e) => pickImage(e.target.files[0], setBanner, "banner")} />
                            </label>
                            {err("banner")}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Event logo (optional)</label>
                            <div className="flex items-center gap-4">
                                {(logo || existing.logo) ? (
                                    <img
                                        src={logo ? URL.createObjectURL(logo) : imageUrl(existing.logo)}
                                        alt="Logo preview"
                                        className="h-16 w-16 rounded-xl object-cover border border-slate-200"
                                    />
                                ) : (
                                    <div className="h-16 w-16 rounded-xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-400">
                                        <ImagePlus className="h-5 w-5" />
                                    </div>
                                )}
                                <label className="cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                                    Choose logo
                                    <input type="file" accept="image/*" className="hidden" onChange={(e) => pickImage(e.target.files[0], setLogo, "logo")} />
                                </label>
                            </div>
                            {err("logo")}
                        </div>
                    </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => (step === 0 ? navigate("/events") : setStep(step - 1))}
                    >
                        {step === 0 ? "Cancel" : "Back"}
                    </Button>
                    {step < STEPS.length - 1 ? (
                        <Button type="button" onClick={next}>Next</Button>
                    ) : (
                        <Button type="button" onClick={handleSave} loading={saving}>
                            {saving ? "Saving..." : "Save event"}
                        </Button>
                    )}
                </div>
            </Card>
        </div>
    );
}
