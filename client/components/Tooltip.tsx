"use client";

interface TooltipProps { label: string; children: React.ReactNode; }

export default function Tooltip({ label, children }: TooltipProps) {
    return <span className="tooltip-wrap" tabIndex={0} aria-label={label}><span className="tooltip-trigger">{children}</span><span className="tooltip-content" role="tooltip">{label}</span></span>;
}
