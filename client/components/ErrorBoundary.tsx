"use client";

import React from "react";

interface Props { children: React.ReactNode; }
interface State { hasError: boolean; }

export default class ErrorBoundary extends React.Component<Props, State> {
    state: State = { hasError: false };

    static getDerivedStateFromError(): State { return { hasError: true }; }

    render() {
        if (this.state.hasError) {
            return <div className="error-card" role="alert">This analysis could not be rendered. Try refreshing the briefing or exporting the raw Markdown.</div>;
        }
        return this.props.children;
    }
}
