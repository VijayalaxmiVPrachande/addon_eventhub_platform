import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import PublicEventRenderer from "../components/PublicEventRenderer";

const STATE_MESSAGES = {
    CANCELLED: { title: "Event cancelled", body: "This event has been cancelled by the organizer." },
    CLOSED: { title: "Registrations closed", body: "The organizer has closed registrations for this event." },
    NOT_STARTED: { title: "Registrations not open yet", body: "Check back when the registration window opens." },
    ENDED: { title: "Registrations ended", body: "The registration window for this event has closed." },
    FULL: { title: "Sold out", body: "All available seats for this event have been claimed." },
};

export default function PublicEventPage() {
    const { slug } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);

    useEffect(() => {
        setLoading(true);
        api.get(`/api/public/events/${slug}`)
            .then((res) => {
                setData(res.data);
                setNotFound(false);
            })
            .catch(() => setNotFound(true))
            .finally(() => setLoading(false));
    }, [slug]);

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading event...</div>;
    }

    if (notFound || !data) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
                <div className="bg-white rounded-2xl shadow-sm p-8 max-w-md w-full text-center space-y-2">
                    <h1 className="text-2xl font-bold text-gray-900">Event not found</h1>
                    <p className="text-sm text-gray-500">
                        This event page does not exist or is not currently published.
                    </p>
                </div>
            </div>
        );
    }

    const stateMsg = STATE_MESSAGES[data.registrationState];

    return (
        <PublicEventRenderer
            data={data}
            registrationSlot={
                <section className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 space-y-4">
                    <h2 className="text-2xl font-bold text-gray-900">Register</h2>
                    {stateMsg ? (
                        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
                            <p className="font-semibold text-amber-900">{stateMsg.title}</p>
                            <p className="text-sm text-amber-800 mt-1">{stateMsg.body}</p>
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500">
                            Registration form will be enabled here in the next step.
                        </p>
                    )}
                </section>
            }
        />
    );
}
