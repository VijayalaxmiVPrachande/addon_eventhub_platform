import { Loader2 } from "lucide-react";

const VARIANTS = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs border border-transparent",
    secondary: "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 shadow-2xs",
    ghost: "bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent",
    danger: "bg-red-600 text-white hover:bg-red-700 shadow-xs border border-transparent",
    dangerOutline: "bg-white text-red-600 border border-red-200 hover:bg-red-50",
};

const SIZES = {
    sm: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
    md: "px-4 py-2 text-sm rounded-xl gap-2",
    lg: "px-5 py-2.5 text-sm rounded-xl gap-2",
};

export default function Button({
    variant = "primary",
    size = "md",
    loading = false,
    disabled = false,
    className = "",
    children,
    ...props
}) {
    return (
        <button
            disabled={disabled || loading}
            className={`inline-flex items-center justify-center font-medium transition-colors duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
            {...props}
        >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {children}
        </button>
    );
}
