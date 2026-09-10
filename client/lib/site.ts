export const siteConfig = {
    name: "Repo Explainer",
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    description: "Understand an unfamiliar GitHub repository before you change it.",
    contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@repoexplainer.dev",
    supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "",
    githubUrl: "https://github.com/ajitashwath/repo-explainer",
    githubProfileUrl: "https://github.com/ajitashwath",
    supportHours: "Asynchronous support · replies on business days",
};

export const services = [
    { slug: "repository-briefings", title: "Repository briefings", description: "A structured first pass through the architecture, setup, critical paths, and watch-outs.", eyebrow: "01 / ORIENTATION" },
    { slug: "change-impact", title: "Change impact", description: "Trace the likely blast radius of changing a file before the change becomes a surprise incident.", eyebrow: "02 / RISK" },
    { slug: "repo-chat", title: "Grounded repo chat", description: "Ask practical follow-ups against the inspected tree and file excerpts instead of a generic model memory.", eyebrow: "03 / FOLLOW-UPS" },
];

export const posts = [
    { slug: "how-to-read-a-new-repository", title: "How to read a new repository without reading every file", date: "2026-09-11", excerpt: "A practical sequence for finding the boundaries, entry points, and risky paths first.", sections: ["Start with the boundary", "Find the first request", "Follow the side effects"] },
    { slug: "architecture-map-vs-file-tree", title: "An architecture map is not a file tree", date: "2026-09-08", excerpt: "Why a sorted list of paths is useful evidence but not yet a mental model.", sections: ["The tree is evidence", "The map is a set of relationships", "What to ask next"] },
    { slug: "safe-change-impact-analysis", title: "A safer way to estimate change impact", date: "2026-09-04", excerpt: "Use ownership, callers, data boundaries, and tests to turn a risky edit into a plan.", sections: ["Name the changed contract", "Trace callers and consumers", "Make the smallest safe edit"] },
    { slug: "why-llm-briefings-need-evidence", title: "Why LLM briefings need evidence", date: "2026-08-28", excerpt: "A useful code explanation must show where its claims came from and where uncertainty remains.", sections: ["Ground the claim", "Surface uncertainty", "Do not confuse polish with proof"] },
    { slug: "repository-onboarding-checklist", title: "The ten-minute repository onboarding checklist", date: "2026-08-21", excerpt: "The small set of questions that gets a new engineer productive without fake certainty.", sections: ["Run the project", "Trace one path", "Write down the traps"] },
];
