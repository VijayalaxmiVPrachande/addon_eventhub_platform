import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Building2, CheckCircle2, ImagePlus, Sparkles } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { Alert, Button } from "../components/ui";

export default function Register() {
    const [form, setForm] = useState({
        name: "", email: "", phone: "", password: "", description: "",
    });
    const [logo, setLogo] = useState(null);
    const [preview, setPreview] = useState(null);
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const { saveSession } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const handleLogo = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
            setErrors({ ...errors, logo: "Only PNG, JPG, WEBP or GIF images" });
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setErrors({ ...errors, logo: "Logo must be under 5MB" });
            return;
        }
        setErrors({ ...errors, logo: undefined });
        setLogo(file);
        setPreview(URL.createObjectURL(file));
    };

    const validate = () => {
        const e = {};
        if (!form.name.trim()) e.name = "Organization name is required";
        if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email";
        if (!/^\+?[0-9]{10,15}$/.test(form.phone)) e.phone = "Phone must be 10-15 digits";
        if (form.password.length < 8) e.password = "Password must be at least 8 characters";
        return e;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        const clientErrors = validate();
        setErrors(clientErrors);
        if (Object.keys(clientErrors).length) return;

        const data = new FormData();
        Object.entries(form).forEach(([k, v]) => data.append(k, v));
        if (logo) data.append("logo", logo);

        setLoading(true);
        try {
            const res = await api.post("/api/auth/register", data);
            saveSession(res.data);
            navigate("/dashboard");
        } catch (err) {
            const body = err.response?.data;
            if (body?.errors) setErrors(body.errors);
            setMessage(body?.message || "Could not reach the server. Try again.");
        } finally {
            setLoading(false);
        }
    };

    const inputClass = (field) =>
        `w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
            errors[field] ? "border-red-500" : "border-slate-300"
        }`;

    return (
        <div className="min-h-screen bg-slate-50 grid grid-cols-1 lg:grid-cols-2">
            {/* Branded side panel */}
            <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 text-white p-12">
                <Link to="/" className="inline-flex items-center gap-2.5 font-bold text-xl">
                    <span className="h-9 w-9 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
                        <Sparkles className="h-5 w-5" />
                    </span>
                    EventHub
                </Link>

                <div className="space-y-6 max-w-md">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                        <Building2 className="h-3.5 w-3.5" />
                        For clubs, campuses &amp; communities
                    </div>
                    <h2 className="text-3xl font-bold leading-snug">
                        Create your organization account in under a minute.
                    </h2>
                    <ul className="space-y-3 text-indigo-100 text-sm">
                        <li className="flex items-center gap-2.5">
                            <CheckCircle2 className="h-4 w-4 text-indigo-200 shrink-0" />
                            Publish unlimited free events with custom slugs
                        </li>
                        <li className="flex items-center gap-2.5">
                            <CheckCircle2 className="h-4 w-4 text-indigo-200 shrink-0" />
                            Prevent overselling with seat-locked ticket categories
                        </li>
                        <li className="flex items-center gap-2.5">
                            <CheckCircle2 className="h-4 w-4 text-indigo-200 shrink-0" />
                            Export attendee lists to Excel-ready CSV anytime
                        </li>
                    </ul>
                </div>

                <p className="text-xs text-indigo-200">Free to start · No credit card required</p>
            </div>

            {/* Form column */}
            <div className="flex flex-col justify-center items-center px-4 py-10 sm:px-8">
                <div className="w-full max-w-lg space-y-5">
                    <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600">
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to public events
                    </Link>

                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-4"
                    >
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Create your organization</h1>
                            <p className="text-sm text-slate-500 mt-1">Sign up to start building and publishing events.</p>
                        </div>

                        {message && <Alert variant="error">{message}</Alert>}

                        <div>
                            <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700 mb-1">Organization name *</label>
                            <input id="reg-name" name="name" value={form.name} onChange={handleChange} placeholder="Acme Tech Club" className={inputClass("name")} />
                            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700 mb-1">Email *</label>
                                <input id="reg-email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="team@club.org" className={inputClass("email")} />
                                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                            </div>
                            <div>
                                <label htmlFor="reg-phone" className="block text-sm font-medium text-slate-700 mb-1">Phone *</label>
                                <input id="reg-phone" name="phone" value={form.phone} onChange={handleChange} placeholder="9876543210" className={inputClass("phone")} />
                                {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700 mb-1">Password *</label>
                            <input id="reg-password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="At least 8 characters" className={inputClass("password")} />
                            {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
                        </div>

                        <div>
                            <label htmlFor="reg-desc" className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                            <textarea id="reg-desc" name="description" rows={2} value={form.description} onChange={handleChange} placeholder="Tell attendees what your organization does..." className={inputClass("description")} />
                            {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Organization logo (optional)</label>
                            <div className="flex items-center gap-4">
                                {preview ? (
                                    <img src={preview} alt="Logo preview" className="h-14 w-14 rounded-xl object-cover border border-slate-200 shrink-0" />
                                ) : (
                                    <div className="h-14 w-14 rounded-xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-400 shrink-0">
                                        <ImagePlus className="h-5 w-5" />
                                    </div>
                                )}
                                <label className="cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                                    Choose image
                                    <input type="file" accept="image/*" onChange={handleLogo} className="hidden" />
                                </label>
                            </div>
                            {errors.logo && <p className="text-xs text-red-600 mt-1">{errors.logo}</p>}
                        </div>

                        <Button type="submit" loading={loading} size="lg" className="w-full">
                            {loading ? "Creating account..." : "Create account"}
                        </Button>

                        <p className="text-sm text-center text-slate-600 pt-1">
                            Already registered?{" "}
                            <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
                                Log in
                            </Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}
