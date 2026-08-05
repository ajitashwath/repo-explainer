export type KeyMode = "app" | "personal";

const MODE_KEY = "repo-explainer:key-mode";
const API_KEY = "repo-explainer:groq-key";

export function getKeyMode(): KeyMode {
    if (typeof window === "undefined") return "app";
    return window.sessionStorage.getItem(MODE_KEY) === "personal" ? "personal" : "app";
}

export function getStoredApiKey(): string | undefined {
    if (typeof window === "undefined" || getKeyMode() !== "personal") return undefined;
    const key = window.sessionStorage.getItem(API_KEY)?.trim();
    return key || undefined;
}

export function saveKeySettings(mode: KeyMode, apiKey: string) {
    if (typeof window === "undefined") return;
    window.sessionStorage.setItem(MODE_KEY, mode);
    if (apiKey.trim()) window.sessionStorage.setItem(API_KEY, apiKey.trim());
    else window.sessionStorage.removeItem(API_KEY);
}
