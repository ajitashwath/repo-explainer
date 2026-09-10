"use client";

import { useEffect, useState } from "react";
import { getAppConfig } from "@/lib/api";
import { getKeyMode, saveKeySettings, type KeyMode } from "@/lib/key-settings";

export default function ApiKeySettings() {
    const [mode, setMode] = useState<KeyMode>("app");
    const [apiKey, setApiKey] = useState("");
    const [builtInAvailable, setBuiltInAvailable] = useState<boolean | null>(null);
    const [showKey, setShowKey] = useState(false);

    useEffect(() => {
        setMode(getKeyMode());
        setApiKey(window.sessionStorage.getItem("repo-explainer:groq-key") || "");
        getAppConfig().then((config) => setBuiltInAvailable(config.hasBuiltInKey)).catch(() => setBuiltInAvailable(null));
    }, []);

    useEffect(() => {
        saveKeySettings(mode, apiKey);
    }, [mode, apiKey]);

    return (
        <div className="settings-panel">
            <div className="settings-heading">
                <div className="settings-heading-copy"><span className="settings-icon">✦</span><div><p className="eyebrow">Inference source</p><h3>Pick the key for this run</h3></div></div>
                <span className="provider-pill">GROQ</span>
            </div>

            <div className="settings-options" role="radiogroup" aria-label="Inference source">
                <button type="button" role="radio" aria-checked={mode === "app"} className={`key-option ${mode === "app" ? "selected" : ""}`} onClick={() => setMode("app")}>
                    <span className="option-mark">A</span>
                    <span><strong>Hosted inference</strong><small>{builtInAvailable === false ? "No server key configured" : "Use the app's configured key"}</small></span>
                    <span className="option-state">{mode === "app" ? "ON" : ""}</span>
                </button>
                <button type="button" role="radio" aria-checked={mode === "personal"} className={`key-option ${mode === "personal" ? "selected" : ""}`} onClick={() => setMode("personal")}>
                    <span className="option-mark">Y</span>
                    <span><strong>Bring your own key</strong><small>Kept in this browser session only</small></span>
                    <span className="option-state">{mode === "personal" ? "ON" : ""}</span>
                </button>
            </div>

            {mode === "personal" && (
                <label className="key-field">
                    <span>Groq API key</span>
                    <div className="key-input-wrap"><input type={showKey ? "text" : "password"} value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="gsk_…" autoComplete="off" /><button type="button" onClick={() => setShowKey((value) => !value)}>{showKey ? "Hide" : "Show"}</button></div>
                    <small>Sent per request. Never stored by Repo Explainer.</small>
                </label>
            )}

            <div className="settings-foot"><span>{mode === "personal" ? "Session-only" : builtInAvailable === false ? "Needs server setup" : "Ready to analyze"}</span><a className="settings-link" href="https://console.groq.com/keys" target="_blank" rel="noreferrer">Get a Groq key ↗</a></div>
        </div>
    );
}
