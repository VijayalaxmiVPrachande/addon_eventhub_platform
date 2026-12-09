import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import PublicEventRenderer from "../components/PublicEventRenderer";

export default function EventPreview() {
    const { id } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        api.get(`/api/events/${id}/preview`)
            .then((res) => setData(res.data))
            .catch((err) => setError(err.response?.data?.message || "Could not load preview"))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <div className="p-8 text-center text-gray-500">Loading preview...</div>;
    if (error) {
        return (
            <div className="max-w-lg mx-auto p-8 space-y-4">
                <div className="rounded-lg bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>
                <Link to={`/events/${id}?tab=landing`} className="text-sm text-indigo-600 hover:underline">
                    ← Back to builder
                </Link>
            </div>
        );
    }

    return (
        <PublicEventRenderer
            data={data}
            isPreview
            registrationSlot={
                <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center space-y-2">
                    <h2 className="text-xl font-bold text-gray-900">Registration form</h2>
                    <p className="text-sm text-gray-500">
                        Visitors will see your ticket categories ({data.tickets?.length || 0}) and{" "}
                        {data.formFields?.length || 0} custom fields here when the event is published.
                    </p>
                </div>
            }
        />
    );
}
