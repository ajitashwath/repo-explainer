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
        <span
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.25rem 0.75rem",
                border: `1px solid ${c.color}`,
                fontFamily: "var(--font-mono)",
                fontSize: "0.75rem",
                fontWeight: 700,
                color: c.color,
                letterSpacing: "0.1em",
            }}
        >
            {c.emoji} {c.label}
        </span>
    );
}
