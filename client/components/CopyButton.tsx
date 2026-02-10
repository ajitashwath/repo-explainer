"use client";

import { useState } from "react";

interface CopyButtonProps {
    text: string;
    label?: string;
}

export default function CopyButton({ text, label = "COPY" }: CopyButtonProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Fallback
            const ta = document.createElement("textarea");
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <button
            onClick={handleCopy}
            className="btn btn-secondary btn-sm"
            style={{
                fontSize: "0.625rem",
                padding: "0.25rem 0.75rem",
                minWidth: "4.5rem",
            }}
        >
            {copied ? "✓ COPIED" : label}
        </button>
    );
}
