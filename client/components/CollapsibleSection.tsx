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
        <div id={id} className="markdown-section">
            <button className="section-toggle" onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen}>
                <span>{title}</span><span className="toggle-icon">{isOpen ? "−" : "+"}</span>
            </button>

            {isOpen && (
                <div className="section-body">
                    {children}
                </div>
            )}
        </div>
    );
}
