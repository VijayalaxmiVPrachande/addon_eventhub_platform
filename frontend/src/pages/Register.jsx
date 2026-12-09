import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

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
        `w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 ${errors[field] ? "border-red-500" : "border-gray-300"
        }`;

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
            <form onSubmit={handleSubmit} noValidate
                className="w-full max-w-lg bg-white rounded-2xl shadow p-6 sm:p-8 space-y-4">
                <h1 className="text-2xl font-bold text-gray-900">Create your organization</h1>
                <p className="text-sm text-gray-500">Sign up to start creating events.</p>

                {message && (
                    <div className="rounded-lg bg-red-50 text-red-700 text-sm px-3 py-2">{message}</div>
                )}

                <div>
                    <label className="block text-sm font-medium mb-1">Organization name *</label>
                    <input name="name" value={form.name} onChange={handleChange} className={inputClass("name")} />
                    {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Email *</label>
                    <input name="email" type="email" value={form.email} onChange={handleChange} className={inputClass("email")} />
                    {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Phone *</label>
                    <input name="phone" value={form.phone} onChange={handleChange} className={inputClass("phone")} />
                    {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Password *</label>
                    <input name="password" type="password" value={form.password} onChange={handleChange} className={inputClass("password")} />
                    {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Description</label>
                    <textarea name="description" rows={3} value={form.description} onChange={handleChange} className={inputClass("description")} />
                    {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Logo (optional)</label>
                    <input type="file" accept="image/*" onChange={handleLogo} className="block w-full text-sm" />
                    {errors.logo && <p className="text-xs text-red-600 mt-1">{errors.logo}</p>}
                    {preview && <img src={preview} alt="Logo preview" className="mt-2 h-16 w-16 rounded-lg object-cover border" />}
                </div>

                <button type="submit" disabled={loading}
                    className="w-full rounded-lg bg-indigo-600 text-white py-2.5 font-medium hover:bg-indigo-700 disabled:opacity-60">
                    {loading ? "Creating account..." : "Create account"}
                </button>

                <p className="text-sm text-center text-gray-600">
                    Already registered? <Link to="/login" className="text-indigo-600 font-medium">Log in</Link>
                </p>
            </form>
        </div>
    );
}