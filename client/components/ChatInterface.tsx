"use client";

import { useState, useRef, useEffect } from "react";
import MarkdownRenderer from "./MarkdownRenderer";
import { sendChatMessage } from "@/lib/api";

interface Message {
    role: "user" | "assistant";
    content: string;
}

interface ChatInterfaceProps {
    url: string;
    suggestedQuestions?: string[];
}

export default function ChatInterface({ url, suggestedQuestions = [] }: ChatInterfaceProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (text: string) => {
        if (!text.trim() || loading) return;

        const userMsg: Message = { role: "user", content: text };
        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setLoading(true);

        try {
            const reply = await sendChatMessage(url, userMsg.content, messages);

            const botMsg: Message = { role: "assistant", content: reply };
            setMessages((prev) => [...prev, botMsg]);
        } catch (error: any) {
            setMessages((prev) => [
                ...prev,
                { role: "assistant", content: `*Error: ${error.message}*` },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSend(input);
    };

    return (
        <div style={{ marginTop: "2rem", display: "flex", flexDirection: "column", height: "70vh" }}>
            {/* Suggested Questions (Chips) */}
            {messages.length === 0 && suggestedQuestions.length > 0 && (
                <div style={{
                    display: "flex",
                    gap: "0.5rem",
                    flexWrap: "wrap",
                    marginBottom: "1rem",
                    justifyContent: "center"
                }}>
                    {suggestedQuestions.map((q, i) => (
                        <button
                            key={i}
                            onClick={() => handleSend(q)}
                            style={{
                                background: "#262626",
                                border: "1px solid #404040",
                                padding: "0.5rem 1rem",
                                borderRadius: "999px",
                                color: "#e5e5e5",
                                fontSize: "0.875rem",
                                cursor: "pointer",
                                transition: "all 0.2s",
                            }}
                            onMouseOver={(e) => (e.currentTarget.style.background = "#404040")}
                            onMouseOut={(e) => (e.currentTarget.style.background = "#262626")}
                        >
                            {q}
                        </button>
                    ))}
                </div>
            )}

            <div
                style={{
                    flex: 1,
                    border: "1px solid #333",
                    borderRadius: "12px",
                    background: "#0a0a0a",
                    display: "flex",
                    flexDirection: "column",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
                    overflow: "hidden" // Ensure radius clips content
                }}
            >
                {/* Messages Area */}
                <div
                    style={{
                        flex: 1,
                        padding: "1.5rem",
                        overflowY: "auto",
                        display: "flex",
                        flexDirection: "column",
                        gap: "1.5rem",
                    }}
                >
                    {messages.length === 0 && (
                        <div style={{
                            textAlign: "center",
                            color: "#525252",
                            marginTop: "auto",
                            marginBottom: "auto"
                        }}>
                            <h3 style={{ fontSize: "1.25rem", color: "#e5e5e5", marginBottom: "0.5rem" }}>
                                Ask me anything about this repo
                            </h3>
                            <p style={{ fontSize: "0.875rem" }}>
                                I've analyzed the critical files and architecture.
                            </p>
                        </div>
                    )}

                    {messages.map((msg, i) => (
                        <div
                            key={i}
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: msg.role === "user" ? "flex-end" : "flex-start",
                            }}
                        >
                            <div
                                style={{
                                    maxWidth: "85%",
                                    padding: "0.875rem 1.25rem",
                                    borderRadius: "12px",
                                    borderTopRightRadius: msg.role === "user" ? "2px" : "12px",
                                    borderTopLeftRadius: msg.role === "assistant" ? "2px" : "12px",
                                    background: msg.role === "user" ? "#E5E5E5" : "#171717",
                                    color: msg.role === "user" ? "#000" : "#E5E5E5",
                                    fontSize: "0.9375rem",
                                    lineHeight: "1.6",
                                }}
                            >
                                {msg.role === "assistant" ? (
                                    <MarkdownRenderer content={msg.content} />
                                ) : (
                                    msg.content
                                )}
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <form
                    onSubmit={onSubmit}
                    style={{
                        padding: "1rem 1.5rem",
                        background: "#0a0a0a",
                        borderTop: "1px solid #262626",
                    }}
                >
                    <div style={{ position: "relative" }}>
                        <input
                            type="text"
                            placeholder="Type a question..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            disabled={loading}
                            style={{
                                width: "100%",
                                padding: "1rem 3.5rem 1rem 1.25rem",
                                borderRadius: "999px",
                                background: "#171717",
                                border: "1px solid #333",
                                color: "#fff",
                                fontSize: "1rem",
                                outline: "none",
                            }}
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            style={{
                                position: "absolute",
                                right: "0.5rem",
                                top: "50%",
                                transform: "translateY(-50%)",
                                background: input.trim() ? "#fff" : "#333",
                                color: input.trim() ? "#000" : "#737373",
                                border: "none",
                                borderRadius: "50%",
                                width: "2.5rem",
                                height: "2.5rem",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: input.trim() ? "pointer" : "default",
                                transition: "all 0.2s"
                            }}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
