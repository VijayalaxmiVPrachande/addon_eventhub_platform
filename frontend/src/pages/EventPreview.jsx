import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../api/axios";
import PublicEventRenderer from "../components/PublicEventRenderer";
import { Alert, Card, Skeleton } from "../components/ui";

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

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 max-w-5xl mx-auto px-4 py-12 space-y-6">
                <Skeleton className="h-64 w-full rounded-3xl" />
                <Skeleton className="h-48 w-full rounded-2xl" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-lg mx-auto p-8 space-y-4">
                <Alert variant="error">{error}</Alert>
                <Link to={`/events/${id}?tab=landing`} className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:underline">
                    <ArrowLeft className="h-4 w-4" /> Back to builder
                </Link>
            </div>
        );
    }

    return (
        <PublicEventRenderer
            data={data}
            isPreview
            registrationSlot={
                <Card className="p-8 text-center space-y-2">
                    <h2 className="text-xl font-bold text-slate-900">Registration form</h2>
                    <p className="text-sm text-slate-500">
                        Visitors will see your ticket categories ({data.tickets?.length || 0}) and{" "}
                        {data.formFields?.length || 0} custom fields here when the event is published.
                    </p>
                </Card>
            }
        />
    );
}
