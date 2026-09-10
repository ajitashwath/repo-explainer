import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { services } from "@/lib/site";

export function generateStaticParams() { return services.map((service) => ({ slug: service.slug })); }
export function generateMetadata({ params }: { params: { slug: string } }): Metadata { const service = services.find((item) => item.slug === params.slug); return service ? { title: `${service.title} · Repo Explainer`, description: service.description, alternates: { canonical: `/services/${service.slug}` } } : {}; }

export default function ServicePage({ params }: { params: { slug: string } }) {
    const service = services.find((item) => item.slug === params.slug);
    if (!service) notFound();
    return <main className="content-page"><div className="content-intro"><p className="eyebrow">{service.eyebrow}</p><h1>{service.title}</h1><p>{service.description}</p><a className="btn btn-primary" href="/">Start with a repository ↗</a></div><section className="service-detail"><h2>What this gives you</h2><div className="service-steps"><div><strong>01</strong><p>Inspect the highest-signal evidence first.</p></div><div><strong>02</strong><p>Separate observed facts from model inference.</p></div><div><strong>03</strong><p>Leave with a concrete next question or safer change plan.</p></div></div></section></main>;
}
