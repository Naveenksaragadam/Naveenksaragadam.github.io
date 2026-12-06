import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Attributions | Naveen Saragadam",
    description: "Credit for the type, icons, libraries and services behind this site.",
    alternates: { canonical: "https://naveen-s.vercel.app/attributions" },
    openGraph: { url: "https://naveen-s.vercel.app/attributions" },
};

const groups: { heading: string; items: { name: string; detail: string; href: string }[] }[] = [
    {
        heading: "Type",
        items: [
            { name: "Inter", detail: "Interface type, SIL Open Font License.", href: "https://fonts.google.com/specimen/Inter" },
            { name: "Playfair Display", detail: "Serif display type, SIL Open Font License.", href: "https://fonts.google.com/specimen/Playfair+Display" },
            { name: "JetBrains Mono", detail: "Monospace type, SIL Open Font License.", href: "https://fonts.google.com/specimen/JetBrains+Mono" },
        ],
    },
    {
        heading: "Icons",
        items: [
            { name: "Lucide", detail: "Interface icons, ISC License.", href: "https://lucide.dev" },
            { name: "Simple Icons", detail: "Brand and technology marks, CC0 1.0. Served from cdn.simpleicons.org.", href: "https://simpleicons.org" },
        ],
    },
    {
        heading: "Libraries",
        items: [
            { name: "Next.js", detail: "React framework.", href: "https://nextjs.org" },
            { name: "React", detail: "UI library.", href: "https://react.dev" },
            { name: "Tailwind CSS", detail: "Styling.", href: "https://tailwindcss.com" },
            { name: "Framer Motion", detail: "Animations and scroll effects.", href: "https://www.framer.com/motion" },
            { name: "Lenis", detail: "Smooth scrolling.", href: "https://lenis.darkroom.engineering" },
            { name: "next-themes", detail: "Dark and light mode.", href: "https://github.com/pacocoursey/next-themes" },
            { name: "react-calendly", detail: "Calendly booking embed.", href: "https://github.com/tcampbell444/react-calendly" },
            { name: "Vercel Analytics", detail: "Privacy-friendly page stats.", href: "https://vercel.com/analytics" },
        ],
    },
    {
        heading: "Services",
        items: [
            { name: "Vercel", detail: "Hosting and deployment.", href: "https://vercel.com" },
            { name: "Calendly", detail: "Call booking.", href: "https://calendly.com" },
            { name: "GitHub", detail: "Code hosting. The contribution graph reads my public GitHub profile.", href: "https://github.com" },
        ],
    },
];

export default function AttributionsPage() {
    return (
        <main id="main-content" className="min-h-screen">
            <div className="max-w-3xl mx-auto px-6 pt-40 pb-32">
                <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-4">Attributions</p>
                <h1 className="text-4xl md:text-6xl font-serif font-bold text-zinc-900 dark:text-white tracking-tight mb-6">
                    Credit where it&apos;s due
                </h1>
                <p className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed mb-16">
                    The type, icons, libraries and services behind this site — and the imagery on it.
                </p>

                {groups.map((group) => (
                    <section key={group.heading} className="mb-14">
                        <h2 className="text-xs font-bold text-zinc-400 dark:text-white/40 uppercase tracking-[0.2em] mb-6">
                            {group.heading}
                        </h2>
                        <ul className="divide-y divide-zinc-200 dark:divide-white/10 border-t border-b border-zinc-200 dark:border-white/10">
                            {group.items.map((item) => (
                                <li key={item.name} className="py-5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6">
                                    <a
                                        href={item.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="sm:w-48 shrink-0 font-medium text-zinc-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                                    >
                                        {item.name}
                                    </a>
                                    <span className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{item.detail}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}

                <section className="mb-14">
                    <h2 className="text-xs font-bold text-zinc-400 dark:text-white/40 uppercase tracking-[0.2em] mb-6">
                        Imagery
                    </h2>
                    <div className="space-y-4 text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        <p>The portrait on the home page is my own photo.</p>
                        <p>The hero tile artwork is AI-generated.</p>
                        <p>
                            The company marks in the Work &amp; Experience timeline are custom letter tiles drawn for this
                            site — they are not the companies&apos; official logos.
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}
