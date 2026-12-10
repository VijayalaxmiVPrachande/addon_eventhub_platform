const BADGE_VARIANTS = {
    neutral: "bg-slate-100 text-slate-700 ring-slate-200",
    primary: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    success: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    warning: "bg-amber-50 text-amber-800 ring-amber-200",
    danger: "bg-red-50 text-red-700 ring-red-200",
};

export default function Badge({ variant = "neutral", className = "", children }) {
    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral} ${className}`}
        >
            {children}
        </span>
    );
}
