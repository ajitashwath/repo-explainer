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
        <div style={{ display: "flex", gap: "0" }}>
            {depths.map((d) => (
                <button
                    key={d.id}
                    onClick={() => onChange(d.id)}
                    style={{
                        flex: 1,
                        padding: "1rem",
                        background: value === d.id ? "#ffffff" : "transparent",
                        color: value === d.id ? "#000000" : "#737373",
                        border: "2px solid",
                        borderColor: value === d.id ? "#ffffff" : "#262626",
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        letterSpacing: "0.1em",
                        textAlign: "center",
                        transition: "all 0.1s",
                        marginLeft: d.id !== "beginner" ? "-2px" : "0",
                    }}
                    title={d.desc}
                >
                    <div>{d.label}</div>
                    <div
                        style={{
                            fontSize: "0.625rem",
                            fontWeight: 400,
                            marginTop: "0.25rem",
                            letterSpacing: "0",
                            color: value === d.id ? "#404040" : "#404040",
                        }}
                    >
                        {d.desc}
                    </div>
                </button>
            ))}
        </div>
    );
}
