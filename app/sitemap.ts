import type { MetadataRoute } from "next";

const base = "https://naveen-s.vercel.app";

const pages: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/journey", priority: 0.8 },
    { path: "/work", priority: 0.8 },
    { path: "/book", priority: 0.7 },
    { path: "/links", priority: 0.6 },
    { path: "/blog", priority: 0.6 },
    { path: "/guestbook", priority: 0.5 },
    { path: "/uses", priority: 0.5 },
    { path: "/attributions", priority: 0.4 },
    { path: "/rss", priority: 0.4 },
    { path: "/privacy", priority: 0.3 },
    { path: "/terms", priority: 0.3 },
    { path: "/cookies", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
    return pages.map((page) => ({
        url: `${base}${page.path}`,
        lastModified: new Date("2026-12-03"),
        changeFrequency: "monthly",
        priority: page.priority,
    }));
}
