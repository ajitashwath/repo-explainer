"use client";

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

/**
 * Render markdown-like text to HTML (simplified renderer)
 */
function renderMarkdownToHtml(text: string): string {
    let html = text
        // Code blocks
        .replace(/```(\w*)\n([\s\S]*?)\n```/g, '<pre><code>$2</code></pre>')
        // Inline code
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        // Bold
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        // Italic
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        // H3
        .replace(/^### (.+)$/gm, '<h3>$1</h3>')
        // Bullet lists
        .replace(/^- (.+)$/gm, '<li>$1</li>')
        // Numbered lists
        .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
        // Wrap consecutive <li> in <ul>
        .replace(/((?:<li>.*<\/li>\n?)+)/g, '<ul>$1</ul>')
        // Paragraphs (lines that aren't already HTML)
        .replace(/^(?!<[a-z])((?!^\s*$).+)$/gm, '<p>$1</p>')
        // Fix double-wrapped
        .replace(/<p><h3>/g, '<h3>')
        .replace(/<\/h3><\/p>/g, '</h3>');

    return html;
}

export default function MarkdownRenderer({
    content,
    isStreaming = false,
}: MarkdownRendererProps) {
    const sections = parseSections(content);

    return (
        <div>
            {sections.map((section, i) => {
                if (section.title === "__header__") {
                    return (
                        <div
                            key={i}
                            className="markdown-content"
                            dangerouslySetInnerHTML={{
                                __html: renderMarkdownToHtml(section.body),
                            }}
                        />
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
                        <div style={{ position: "relative" }}>
                            <div
                                style={{
                                    position: "absolute",
                                    top: 0,
                                    right: 0,
                                }}
                            >
                                <CopyButton text={`## ${section.title}\n\n${section.body}`} />
                            </div>
                            <div
                                className={`markdown-content ${isStreaming && isLast ? "cursor-blink" : ""}`}
                                dangerouslySetInnerHTML={{
                                    __html: renderMarkdownToHtml(section.body),
                                }}
                            />
                        </div>
                    </CollapsibleSection>
                );
            })}
        </div>
    );
}
