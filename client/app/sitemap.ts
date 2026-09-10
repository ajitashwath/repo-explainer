import type { MetadataRoute } from "next";
import { posts, services, siteConfig } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
    const pages = ["", "/about", "/gallery", "/contact", "/terms", "/blog", ...services.map((service) => `/services/${service.slug}`), ...posts.map((post) => `/blog/${post.slug}`)];
    return pages.map((path) => ({ url: `${siteConfig.url}${path}`, lastModified: new Date("2026-09-11"), changeFrequency: path.startsWith("/blog") ? "monthly" : "weekly", priority: path === "" ? 1 : 0.7 }));
}
