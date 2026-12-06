import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Uses | Naveen Saragadam",
    description: "The hardware, software and services Naveen Saragadam uses every day, and the stack this site runs on.",
    alternates: { canonical: "https://naveen-s.vercel.app/uses" },
    openGraph: { url: "https://naveen-s.vercel.app/uses" },
};

const sections: { heading: string; items: { name: string; detail: string }[] }[] = [
    {
        heading: "Hardware",
        items: [
            { name: "MacBook", detail: "My daily driver. Everything I build and write happens here." },
            { name: "iPhone", detail: "On Visible. The in-between-moments device." },
        ],
    },
    {
        heading: "Browsers",
        items: [
            { name: "Brave", detail: "My everyday browser." },
            { name: "Chrome", detail: "For testing, and the occasional site that wants Chrome." },
        ],
    },
    {
        heading: "Services",
        items: [
            { name: "GitHub", detail: "Where the code lives." },
            { name: "Vercel", detail: "Hosts this site." },
            { name: "Calendly", detail: "Powers Book a Call." },
            { name: "Gmail", detail: "Email." },
            { name: "LinkedIn", detail: "My professional profile." },
        ],
    },
    {
        heading: "This site runs on",
        items: [
            { name: "Next.js 16", detail: "React framework, App Router." },
            { name: "React 19", detail: "UI." },
            { name: "Tailwind CSS 4", detail: "Styling." },
            { name: "TypeScript", detail: "Types throughout." },
            { name: "Framer Motion", detail: "Animations and scroll effects." },
            { name: "Lenis", detail: "Smooth scrolling." },
            { name: "Lucide", detail: "Icons." },
            { name: "Vercel Analytics", detail: "Privacy-friendly page stats." },
        ],
    },
    {
        heading: "AI assistance",
        items: [
            { name: "Meta Muse", detail: "AI assistant that helped build this site." },
            { name: "ChatGPT", detail: "AI assistant that helped build this site." },
            { name: "Claude AI", detail: "AI assistant that helped build this site." },
        ],
    },
];

export default function UsesPage() {
    return (
        <main id="main-content" className="min-h-screen">
            <div className="max-w-3xl mx-auto px-6 pt-40 pb-32">
                <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-4">Uses</p>
                <h1 className="text-4xl md:text-6xl font-serif font-bold text-zinc-900 dark:text-white tracking-tight mb-6">
                    What I use
                </h1>
                <p className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed mb-16">
                    The tools I reach for every day — hardware, software, and the stack this site runs on.
                </p>

                {sections.map((section) => (
                    <section key={section.heading} className="mb-14">
                        <h2 className="text-xs font-bold text-zinc-400 dark:text-white/40 uppercase tracking-[0.2em] mb-6">
                            {section.heading}
                        </h2>
                        <ul className="divide-y divide-zinc-200 dark:divide-white/10 border-t border-b border-zinc-200 dark:border-white/10">
                            {section.items.map((item) => (
                                <li key={item.name} className="py-5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6">
                                    <span className="sm:w-48 shrink-0 font-medium text-zinc-900 dark:text-white">{item.name}</span>
                                    <span className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{item.detail}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}

                <p className="text-sm text-zinc-500 dark:text-zinc-600">
                    This list changes as the work does.
                </p>
            </div>
        </main>
    );
}
