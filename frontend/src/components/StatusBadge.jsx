import Badge from "./ui/Badge";

const STATUS_MAP = {
    DRAFT: { variant: "neutral", label: "Draft" },
    PUBLISHED: { variant: "success", label: "Published" },
    UNPUBLISHED: { variant: "warning", label: "Unpublished" },
    CANCELLED: { variant: "danger", label: "Cancelled" },
};

export default function StatusBadge({ status, takenDown }) {
    if (takenDown) {
        return <Badge variant="danger">Taken down</Badge>;
    }
    const cfg = STATUS_MAP[status] || STATUS_MAP.DRAFT;
    return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
