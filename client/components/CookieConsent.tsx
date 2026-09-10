"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "repo-explainer:cookie-choice";

export default function CookieConsent() {
    const [visible, setVisible] = useState(false);
    useEffect(() => { setVisible(window.localStorage.getItem(STORAGE_KEY) === null); }, []);
    if (!visible) return null;
    const dismiss = () => { window.localStorage.setItem(STORAGE_KEY, "essential-only"); setVisible(false); };
    return <aside className="cookie-banner" role="dialog" aria-label="Cookie notice"><div><strong>Essential storage only</strong><p>Repo Explainer uses browser storage for your session key and this preference. No analytics cookies are installed by default.</p></div><button className="btn btn-secondary btn-sm" onClick={dismiss}>Got it</button></aside>;
}
