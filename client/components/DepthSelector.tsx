"use client";

interface DepthSelectorProps {
    value: string;
    onChange: (depth: string) => void;
}

const depths = [
    {
        id: "beginner",
        label: "BEGINNER",
        desc: "No assumptions. Explain everything.",
    },
    {
        id: "developer",
        label: "DEVELOPER",
        desc: "Skip basics. Focus on architecture.",
    },
    {
        id: "advanced",
        label: "ADVANCED",
        desc: "Tradeoffs, edge cases, the ugly truth.",
    },
];

export default function DepthSelector({ value, onChange }: DepthSelectorProps) {
    return (
        <div className="depth-selector">
            {depths.map((d) => (
                <button
                    key={d.id}
                    type="button"
                    onClick={() => onChange(d.id)}
                    className={`depth-option ${value === d.id ? "selected" : ""}`}
                    title={d.desc}
                >
                    <span>{d.label}</span><small>{d.desc}</small>
                </button>
            ))}
        </div>
    );
}
