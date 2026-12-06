import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Terms of Use | Naveen Saragadam",
    description: "The terms for using this personal portfolio site.",
    alternates: { canonical: "https://naveen-s.vercel.app/terms" },
    openGraph: { url: "https://naveen-s.vercel.app/terms" },
};

const sections: { heading: string; body: string[] }[] = [
    {
        heading: "What this site is",
        body: [
            "This is my personal portfolio. It describes my work, my experience, and the projects I have built.",
        ],
    },
    {
        heading: "Ownership",
        body: [
            "Everything on this site — words, design, and images — is mine, © 2026 Naveen Saragadam, unless credited otherwise on the Attributions page. Don't copy or reuse it without asking.",
        ],
    },
    {
        heading: "Accuracy",
        body: [
            "I keep the information here accurate, but it changes as my work does. It comes with no warranties — use your own judgment, and verify anything that matters before acting on it.",
        ],
    },
    {
        heading: "Booking a call",
        body: [
            "Booking a call through this site is a request, not a guarantee — availability can change. The booking itself runs through Calendly, and Calendly's terms apply to it.",
        ],
    },
    {
        heading: "Links to elsewhere",
        body: [
            "This site links out to LinkedIn, GitHub, and other services. Those links are for convenience, not endorsements, and I am not responsible for what those sites do.",
        ],
    },
    {
        heading: "Acceptable use",
        body: [
            "Use the site normally. Don't try to break it, scrape it aggressively, or use it to mislead anyone about who I am or what I do.",
        ],
    },
    {
        heading: "Changes",
        body: [
            "These terms may change as the site does. The date below always shows the latest version. Questions — naveens0519@gmail.com.",
        ],
    },
];

export default function TermsPage() {
    return (
        <main id="main-content" className="min-h-screen">
            <div className="max-w-3xl mx-auto px-6 pt-40 pb-32">
                <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-4">Terms of Use</p>
                <h1 className="text-4xl md:text-6xl font-serif font-bold text-zinc-900 dark:text-white tracking-tight mb-6">
                    Terms, in plain words
                </h1>
                <p className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed mb-16">
                    Short, readable terms for a personal site.
                </p>

                {sections.map((section) => (
                    <section key={section.heading} className="mb-12">
                        <h2 className="text-xl md:text-2xl font-serif font-bold text-zinc-900 dark:text-white mb-4">
                            {section.heading}
                        </h2>
                        <div className="space-y-4 text-zinc-600 dark:text-zinc-400 leading-relaxed">
                            {section.body.map((paragraph, i) => (
                                <p key={i}>{paragraph}</p>
                            ))}
                        </div>
                    </section>
                ))}

                <p className="text-sm text-zinc-500 dark:text-zinc-600">Last updated: December 3, 2026</p>
            </div>
        </main>
    );
}
