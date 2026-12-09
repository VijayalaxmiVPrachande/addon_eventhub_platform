import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const [form, setForm] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const { saveSession } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        if (!form.email || !form.password) {
            setError("Email and password are required");
            return;
        }
        setLoading(true);
        try {
            const res = await api.post("/api/auth/login", form);
            saveSession(res.data);
            navigate(res.data.role === "ADMIN" ? "/admin" : "/dashboard");
        } catch (err) {
            setError(err.response?.data?.message || "Could not reach the server. Try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
            <form onSubmit={handleSubmit} noValidate
                className="w-full max-w-md bg-white rounded-2xl shadow p-6 sm:p-8 space-y-4">
                <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
                <p className="text-sm text-gray-500">Log in to manage your events.</p>

                {error && <div className="rounded-lg bg-red-50 text-red-700 text-sm px-3 py-2">{error}</div>}

                <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <input name="email" type="email" value={form.email} onChange={handleChange}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Password</label>
                    <input name="password" type="password" value={form.password} onChange={handleChange}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>

                <button type="submit" disabled={loading}
                    className="w-full rounded-lg bg-indigo-600 text-white py-2.5 font-medium hover:bg-indigo-700 disabled:opacity-60">
                    {loading ? "Logging in..." : "Log in"}
                </button>

                <p className="text-sm text-center text-gray-600">
                    New organization? <Link to="/register" className="text-indigo-600 font-medium">Create an account</Link>
                </p>
            </form>
        </div>
    );
}