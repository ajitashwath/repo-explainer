"use client";

import { useState } from "react";

interface CopyButtonProps {
    text: string;
    label?: string;
}

export default function CopyButton({ text, label = "COPY" }: CopyButtonProps) {
    const [copied, setCopied] = useState(false);
    const [failed, setFailed] = useState(false);

    const handleCopy = async () => {
        setFailed(false);
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(text);
            } else {
                throw new Error("Clipboard API unavailable");
            }
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.setAttribute("readonly", "true");
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            const copiedWithFallback = document.execCommand("copy");
            document.body.removeChild(ta);
            if (copiedWithFallback) {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            } else {
                setFailed(true);
            }
        }
    };

    return (
        <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label={`Copy ${label.toLowerCase()}`}
            className="btn btn-secondary btn-sm copy-button"
        >
            {copied ? "✓ COPIED" : failed ? "COPY FAILED" : label}
        </button>
    );
}
