import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { posts } from "@/lib/site";

export function generateStaticParams() { return posts.map((post) => ({ slug: post.slug })); }
export function generateMetadata({ params }: { params: { slug: string } }): Metadata { const post = posts.find((item) => item.slug === params.slug); return post ? { title: `${post.title} · Repo Explainer`, description: post.excerpt, alternates: { canonical: `/blog/${post.slug}` } } : {}; }

export default function PostPage({ params }: { params: { slug: string } }) { const post = posts.find((item) => item.slug === params.slug); if (!post) notFound(); return <main className="content-page legal-page"><div className="content-intro"><p className="eyebrow">Journal / {post.date}</p><h1>{post.title}</h1><p>{post.excerpt}</p></div><section className="prose-block">{post.sections.map((section, index) => <div key={section}><h2>{section}</h2><p>Good repository work starts by making the next uncertainty smaller. Look for the boundary, name the evidence you have, and choose one path to trace before opening another dozen files. This is where a focused briefing helps: it gives you a map without pretending the map is the territory.</p>{index === 1 && <blockquote>Prefer a concrete question over a complete tour.</blockquote>}</div>)}</section></main>; }
