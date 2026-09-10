import type { Metadata } from "next";
import Link from "next/link";
import { posts } from "@/lib/site";

export const metadata: Metadata = { title: "Journal · Repo Explainer", description: "Notes on repository onboarding, architecture, and safer changes.", alternates: { canonical: "/blog" } };

export default function BlogPage() { return <main className="content-page"><div className="content-intro"><p className="eyebrow">Journal</p><h1>Notes for the first hour in a codebase.</h1><p>Short, practical writing about understanding systems without pretending they are simpler than they are.</p></div><div className="post-list">{posts.map((post) => <article className="post-card" key={post.slug}><span className="feature-number">{post.date}</span><h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2><p>{post.excerpt}</p><Link href={`/blog/${post.slug}`}>Read note ↗</Link></article>)}</div></main>; }
