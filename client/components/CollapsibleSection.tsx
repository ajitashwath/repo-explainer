"use client";

import { useState } from "react";

interface CollapsibleSectionProps {
    title: string;
    children: React.ReactNode;
    defaultOpen?: boolean;
    id?: string;
}

export default function CollapsibleSection({
    title,
    children,
    defaultOpen = false,
    id,
}: CollapsibleSectionProps) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div
            id={id}
            style={{
                border: "1px solid #262626",
                marginBottom: "0.5rem",
            }}
        >
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "1rem 1.25rem",
                    background: isOpen ? "#0a0a0a" : "transparent",
                    border: "none",
                    color: "#ffffff",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.875rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    textAlign: "left",
                    letterSpacing: "0.02em",
                    transition: "background 0.1s",
                }}
            >
                <span>{title}</span>
                <span
                    style={{
                        color: "#525252",
                        fontSize: "1.25rem",
                        fontWeight: 400,
                        transition: "transform 0.1s",
                        transform: isOpen ? "rotate(0deg)" : "rotate(-90deg)",
                    }}
                >
                    ▼
                </span>
            </button>

            {isOpen && (
                <div
                    style={{
                        padding: "1rem 1.25rem",
                        borderTop: "1px solid #262626",
                        background: "#050505",
                    }}
                >
                    {children}
                </div>
            )}
        </div>
    );
}
