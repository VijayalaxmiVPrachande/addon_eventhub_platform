export default function Card({ className = "", padded = true, children, ...props }) {
    return (
        <div
            className={`bg-white rounded-2xl border border-slate-200/80 shadow-xs ${padded ? "p-5 sm:p-6" : ""} ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}
