import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";

const ALERT_STYLES = {
    error: { box: "bg-red-50 border-red-200 text-red-800", Icon: AlertCircle },
    success: { box: "bg-emerald-50 border-emerald-200 text-emerald-800", Icon: CheckCircle2 },
    warning: { box: "bg-amber-50 border-amber-200 text-amber-900", Icon: AlertTriangle },
    info: { box: "bg-indigo-50 border-indigo-200 text-indigo-800", Icon: Info },
};

export default function Alert({ variant = "error", className = "", children }) {
    const { box, Icon } = ALERT_STYLES[variant] || ALERT_STYLES.error;
    return (
        <div role="alert" className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${box} ${className}`}>
            <Icon className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="flex-1">{children}</div>
        </div>
    );
}
