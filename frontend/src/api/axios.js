import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080",
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Expired or invalid token on a protected call: clear the session and go to login
api.interceptors.response.use(
    (res) => res,
    (err) => {
        const url = err.config?.url || "";
        const isAuthCall = url.includes("/api/auth/");
        if (err.response?.status === 401 && !isAuthCall) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "/login";
        }
        return Promise.reject(err);
    }
);

export default api;