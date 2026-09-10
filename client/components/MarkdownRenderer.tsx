"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import CollapsibleSection from "./CollapsibleSection";
import CopyButton from "./CopyButton";

interface MarkdownRendererProps {
    content: string;
    isStreaming?: boolean;
}

/**
 * Parse markdown into sections by ## headers
 */
function parseSections(
    content: string
): Array<{ title: string; body: string }> {
    const lines = content.split("\n");
    const sections: Array<{ title: string; body: string }> = [];
    let currentTitle = "";
    let currentBody: string[] = [];
    let headerContent: string[] = [];
    let foundFirstSection = false;

    for (const line of lines) {
        if (line.startsWith("## ")) {
            if (foundFirstSection) {
                sections.push({
                    title: currentTitle,
                    body: currentBody.join("\n").trim(),
                });
            } else if (headerContent.length > 0) {
                // Everything before first ## is the header
                sections.push({
                    title: "__header__",
                    body: headerContent.join("\n").trim(),
                });
            }
            currentTitle = line.replace("## ", "").trim();
            currentBody = [];
            foundFirstSection = true;
        } else if (foundFirstSection) {
            currentBody.push(line);
        } else {
            headerContent.push(line);
        }
    }

    // Push last section
    if (foundFirstSection && currentTitle) {
        sections.push({
            title: currentTitle,
            body: currentBody.join("\n").trim(),
        });
    } else if (!foundFirstSection && headerContent.length > 0) {
        sections.push({
            title: "__header__",
            body: headerContent.join("\n").trim(),
        });
    }

    return sections;
}

export default function MarkdownRenderer({
    content,
    isStreaming = false,
}: MarkdownRendererProps) {
    const sections = parseSections(content);

    const markdownComponents = {
        pre({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) {
            const codeElement = React.Children.toArray(children)[0];
            const codeChildren = React.isValidElement<{ children?: React.ReactNode }>(codeElement) ? codeElement.props.children : children;
            const value = String(codeChildren ?? "").replace(/\n$/, "");
            return (
                <div className="code-block-wrap">
                    <div className="code-copy"><CopyButton text={value} label="COPY CODE" /></div>
                    <pre {...props}>{children}</pre>
                </div>
            );
        },
    };

    return (
        <div className="markdown-renderer">
            {sections.map((section, i) => {
                if (section.title === "__header__") {
                    return (
                        <div key={i} className="markdown-content">
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={markdownComponents}
                            >
                                {section.body}
                            </ReactMarkdown>
                        </div>
                    );
                }

                const isLast = i === sections.length - 1;

                return (
                    <CollapsibleSection
                        key={i}
                        title={section.title}
                        defaultOpen={true}
                        id={`section-${i}`}
                    >
                        <div>
                            <div className="section-copy"><CopyButton text={`## ${section.title}\n\n${section.body}`} /></div>
                            <div
                                className={`markdown-content ${isStreaming && isLast ? "cursor-blink" : ""
                                    }`}
                            >
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm]}
                                    components={markdownComponents}
                                >
                                    {section.body}
                                </ReactMarkdown>
                            </div>
                        </div>
                    </CollapsibleSection>
                );
            })}
        </div>
    );
}
