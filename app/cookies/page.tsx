import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Cookie Policy | Naveen Saragadam",
    description: "What cookies this site uses — almost none — and how the cookie banner works.",
    alternates: { canonical: "https://naveen-s.vercel.app/cookies" },
    openGraph: { url: "https://naveen-s.vercel.app/cookies" },
};

const sections: { heading: string; body: string[] }[] = [
    {
        heading: "The short version",
        body: [
            "This site sets no tracking cookies. The banner at the bottom asks once whether you are fine with the few functional cookies Calendly sets when you book a call. Your choice is saved on your device, and the banner stays hidden afterwards.",
        ],
    },
    {
        heading: "What this site stores",
        body: [
            "Your theme choice (dark or light) is saved in your browser's local storage — not a cookie. It stays on your device and never leaves it.",
            "Vercel Analytics, which counts page views, uses no cookies and collects no personal data.",
        ],
    },
    {
        heading: "When you book a call",
        body: [
            "Booking runs through Calendly. Its booking widget may set cookies of its own so the booking can work — those are Calendly's cookies, governed by Calendly's cookie policy, not mine.",
        ],
    },
    {
        heading: "What I don't use",
        body: [
            "No advertising cookies. No third-party tracking cookies. No analytics that follow you across sites.",
        ],
    },
    {
        heading: "Clearing what little there is",
        body: [
            "You can clear the theme preference any time by clearing your browser's site data for this site. Questions — naveens0519@gmail.com.",
        ],
    },
];

export default function CookiesPage() {
    return (
        <main id="main-content" className="min-h-screen">
            <div className="max-w-3xl mx-auto px-6 pt-40 pb-32">
                <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-4">Cookie Policy</p>
                <h1 className="text-4xl md:text-6xl font-serif font-bold text-zinc-900 dark:text-white tracking-tight mb-6">
                    Cookies, in plain words
                </h1>
                <p className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed mb-16">
                    A cookie is a small file a site asks your browser to keep. Here is exactly what this site asks
                    for — and what it doesn&apos;t.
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

                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed mb-8">
                    The broader picture — what data this site collects and why — is on the{" "}
                    <Link href="/privacy" className="text-zinc-900 dark:text-white underline underline-offset-4 decoration-zinc-300 dark:decoration-white/30 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                        Privacy Policy
                    </Link>{" "}
                    page.
                </p>

                <p className="text-sm text-zinc-500 dark:text-zinc-600">Last updated: December 5, 2026</p>
            </div>
        </main>
    );
}
