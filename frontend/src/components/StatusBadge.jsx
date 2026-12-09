const styles = {
    DRAFT: "bg-gray-100 text-gray-700",
    PUBLISHED: "bg-green-100 text-green-700",
    UNPUBLISHED: "bg-yellow-100 text-yellow-800",
    CANCELLED: "bg-red-100 text-red-700",
};

export default function StatusBadge({ status, takenDown }) {
    if (takenDown) {
        return <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-red-100 text-red-700">TAKEN DOWN</span>;
    }
    return (
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${styles[status] || styles.DRAFT}`}>
            {status}
        </span>
    );
}