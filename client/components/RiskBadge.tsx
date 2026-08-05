interface RiskBadgeProps {
    level: "low" | "medium" | "high";
}

const config = {
    low: { emoji: "🟢", label: "LOW RISK", color: "#22c55e" },
    medium: { emoji: "🟡", label: "MEDIUM RISK", color: "#eab308" },
    high: { emoji: "🔴", label: "HIGH RISK", color: "#ef4444" },
};

export default function RiskBadge({ level }: RiskBadgeProps) {
    const c = config[level];

    return (
        <span className={`risk-badge risk-${level}`}>
            {c.emoji} {c.label}
        </span>
    );
}
