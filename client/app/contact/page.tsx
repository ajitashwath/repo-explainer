import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = { title: "Contact · Repo Explainer", description: "Contact Repo Explainer for product questions and corrections.", alternates: { canonical: "/contact" } };

export default function ContactPage() {
    return <main className="content-page"><div className="content-intro"><p className="eyebrow">Contact</p><h1>Bring us the confusing repository.</h1><p>Repo Explainer is an asynchronous tool. Send a question, correction, or product note and include the repository URL when it is relevant.</p></div><div className="contact-panel"><div><span className="feature-number">EMAIL</span><h2><a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a></h2><p>{siteConfig.supportHours}</p></div>{siteConfig.supportPhone ? <div><span className="feature-number">PHONE</span><h2><a href={`tel:${siteConfig.supportPhone}`}>{siteConfig.supportPhone}</a></h2><p>Tap to call support.</p></div> : <div><span className="feature-number">PHONE</span><h2>Not configured</h2><p>A tap-to-call number appears here when <code>NEXT_PUBLIC_SUPPORT_PHONE</code> is configured.</p></div>}</div></main>;
}
