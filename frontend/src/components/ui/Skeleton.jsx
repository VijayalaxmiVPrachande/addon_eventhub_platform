export function Skeleton({ className = "" }) {
    return <div className={`animate-pulse rounded-lg bg-slate-200/70 ${className}`} />;
}

export function CardGridSkeleton({ count = 3 }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
                    <Skeleton className="h-32 w-full rounded-xl" />
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                </div>
            ))}
        </div>
    );
}

export function TableSkeleton({ rows = 5 }) {
    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
            <Skeleton className="h-5 w-40" />
            <div className="space-y-2.5 pt-2">
                {Array.from({ length: rows }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full rounded-xl" />
                ))}
            </div>
        </div>
    );
}
