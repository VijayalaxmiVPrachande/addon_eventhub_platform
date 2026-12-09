const API = import.meta.env.VITE_API_URL || "http://localhost:8080";

export const imageUrl = (path) => (path ? `${API}${path}` : null);

export const formatDate = (d) =>
    d
        ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", {
            day: "numeric", month: "short", year: "numeric",
        })
        : "";

export const formatTime = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":");
    const hr = Number(h);
    return `${hr % 12 || 12}:${m} ${hr >= 12 ? "PM" : "AM"}`;
};

export const formatDateTime = (dt) =>
    dt
        ? new Date(dt).toLocaleString("en-IN", {
            day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
        })
        : "";