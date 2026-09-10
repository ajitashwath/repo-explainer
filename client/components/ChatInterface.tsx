"use client";

import { useEffect, useRef, useState } from "react";
import MarkdownRenderer from "./MarkdownRenderer";
import { sendChatMessage } from "@/lib/api";
import ErrorBoundary from "./ErrorBoundary";

interface Message { role: "user" | "assistant"; content: string; }
interface ChatInterfaceProps { url: string; apiKey?: string; suggestedQuestions?: string[]; }

export default function ChatInterface({ url, apiKey, suggestedQuestions = [] }: ChatInterfaceProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

    const handleSend = async (text: string) => {
        if (!text.trim() || loading) return;
        const userMsg: Message = { role: "user", content: text.trim() };
        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setLoading(true);
        try {
            const reply = await sendChatMessage(url, userMsg.content, messages, { apiKey });
            setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
        } catch (error) {
            setMessages((prev) => [...prev, { role: "assistant", content: `**Could not answer that.**\n\n${error instanceof Error ? error.message : "Try again."}` }]);
        } finally { setLoading(false); }
    };

    return (
        <section className="chat-shell" aria-label="Repository chat">
            <div className="chat-top"><strong>Ask the repository</strong><span>{loading ? "Thinking…" : "Grounded in the inspected files"}</span></div>
            {messages.length === 0 && suggestedQuestions.length > 0 && <div className="chat-suggestions">{suggestedQuestions.map((question) => <button key={question} className="suggestion" onClick={() => handleSend(question)}>{question} ↗</button>)}</div>}
            <div className="chat-messages">
                {messages.length === 0 && <div className="chat-empty"><strong>Your context is loaded.</strong>Ask where to start, what a file owns, or what could break if you change it.</div>}
                {messages.map((message, index) => <div className={`message-row ${message.role}`} key={`${message.role}-${index}`}><span className="message-label">{message.role === "user" ? "You" : "Repo Explainer"}</span><div className="message-bubble">{message.role === "assistant" ? <ErrorBoundary><MarkdownRenderer content={message.content} /></ErrorBoundary> : message.content}</div></div>)}
                <div ref={messagesEndRef} />
            </div>
            <form className="chat-form" onSubmit={(event) => { event.preventDefault(); void handleSend(input); }}>
                <input type="text" placeholder="Ask about architecture, setup, or a file…" value={input} onChange={(event) => setInput(event.target.value)} disabled={loading} />
                <button className="btn btn-primary btn-sm" type="submit" disabled={loading || !input.trim()}>Send ↗</button>
            </form>
        </section>
    );
}
