import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Lock, Mail, Sparkles } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { Alert, Button } from "../components/ui";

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
                    <h2 className="text-3xl font-bold leading-snug">
                        Run remarkable events from one workspace.
                    </h2>
                    <ul className="space-y-3 text-indigo-100 text-sm">
                        <li className="flex items-center gap-2.5">
                            <CheckCircle2 className="h-4 w-4 text-indigo-200 shrink-0" />
                            Custom landing pages with schedules, speakers &amp; FAQs
                        </li>
                        <li className="flex items-center gap-2.5">
                            <CheckCircle2 className="h-4 w-4 text-indigo-200 shrink-0" />
                            Dynamic registration forms &amp; ticket capacity limits
                        </li>
                        <li className="flex items-center gap-2.5">
                            <CheckCircle2 className="h-4 w-4 text-indigo-200 shrink-0" />
                            Instant QR tickets &amp; participant CSV exports
                        </li>
                    </ul>
                </div>

                <p className="text-xs text-indigo-200">EventHub — Event Management &amp; Registration Platform</p>
            </div>

            {/* Form column */}
            <div className="flex flex-col justify-center items-center px-4 py-10 sm:px-8">
                <div className="w-full max-w-md space-y-6">
                    <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600">
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to public events
                    </Link>

                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-5"
                    >
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Welcome back</h1>
                            <p className="text-sm text-slate-500 mt-1">Log in to manage your events and attendees.</p>
                        </div>

                        {error && <Alert variant="error">{error}</Alert>}

                        <div>
                            <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                            <div className="relative">
                                <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    id="login-email"
                                    name="email"
                                    type="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="you@organization.com"
                                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                            <div className="relative">
                                <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    id="login-password"
                                    name="password"
                                    type="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                        </div>

                        <Button type="submit" loading={loading} size="lg" className="w-full">
                            {loading ? "Logging in..." : "Log in"}
                        </Button>

                        <p className="text-sm text-center text-slate-600 pt-1">
                            New organization?{" "}
                            <Link to="/register" className="text-indigo-600 font-semibold hover:underline">
                                Create an account
                            </Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}
