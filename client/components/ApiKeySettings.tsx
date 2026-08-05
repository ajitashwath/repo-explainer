"use client";

import { useEffect, useState } from "react";
import { getAppConfig } from "@/lib/api";
import { getKeyMode, saveKeySettings, type KeyMode } from "@/lib/key-settings";

export default function ApiKeySettings() {
    const [mode, setMode] = useState<KeyMode>("app");
    const [apiKey, setApiKey] = useState("");
    const [builtInAvailable, setBuiltInAvailable] = useState<boolean | null>(null);
    const [open, setOpen] = useState(false);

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
            <button className="settings-trigger" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
                <span className="status-dot" data-active={mode === "personal" ? Boolean(apiKey) : builtInAvailable !== false} />
                <span>AI access</span>
                <span className="settings-trigger-value">{mode === "personal" ? "Your Groq key" : "App key"}</span>
                <span className="chevron">{open ? "↑" : "↓"}</span>
            </button>

            {open && (
                <div className="settings-body">
                    <div className="settings-heading">
                        <div>
                            <p className="eyebrow">PRIVATE BY DEFAULT</p>
                            <h3>Choose who pays for inference</h3>
                        </div>
                        <span className="provider-pill">GROQ</span>
                    </div>

                    <div className="settings-options">
                        <button type="button" className={`key-option ${mode === "app" ? "selected" : ""}`} onClick={() => setMode("app")}>
                            <span className="option-radio" />
                            <span><strong>Use the app key</strong><small>{builtInAvailable === false ? "Not configured on this server" : "Fastest setup · key stays server-side"}</small></span>
                        </button>
                        <button type="button" className={`key-option ${mode === "personal" ? "selected" : ""}`} onClick={() => setMode("personal")}>
                            <span className="option-radio" />
                            <span><strong>Use my Groq key</strong><small>Your key is kept in this browser session only</small></span>
                        </button>
                    </div>

                    {mode === "personal" && (
                        <label className="key-field">
                            <span>Groq API key</span>
                            <input type="password" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="gsk_…" autoComplete="off" />
                            <small>Sent over HTTPS per request. Never persisted by Repo Explainer.</small>
                        </label>
                    )}

                    <a className="settings-link" href="https://console.groq.com/keys" target="_blank" rel="noreferrer">Get a Groq key ↗</a>
                </div>
            )}
        </div>
    );
}
