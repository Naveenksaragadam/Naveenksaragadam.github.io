import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Links | Naveen Saragadam",
    description: "Everywhere to find Naveen Saragadam on the internet — LinkedIn, GitHub, email, and this site.",
    alternates: { canonical: "https://naveen-s.vercel.app/links" },
    openGraph: { url: "https://naveen-s.vercel.app/links" },
};

const links: { name: string; detail: string; href: string; external: boolean }[] = [
    { name: "Resume", detail: "Download the PDF resume", href: "/resume.pdf", external: false },
    { name: "LinkedIn", detail: "linkedin.com/in/naveens0519", href: "https://linkedin.com/in/naveens0519", external: true },
    { name: "GitHub", detail: "github.com/Naveenksaragadam", href: "https://github.com/Naveenksaragadam", external: true },
    { name: "Email", detail: "naveens0519@gmail.com", href: "mailto:naveens0519@gmail.com", external: false },
    { name: "Phone", detail: "+1 (480) 869-6966", href: "tel:+14808696966", external: false },
    { name: "Book a Call", detail: "Schedule a 30-minute chat", href: "/book", external: false },
    { name: "Guestbook", detail: "Leave a note, say hello", href: "/guestbook", external: false },
    { name: "Blog", detail: "Thoughts, stories, and ideas — coming soon", href: "/blog", external: false },
    { name: "F1 Pipeline Project", detail: "Formula 1 racing analytics on GitHub", href: "https://github.com/Naveenksaragadam/f1_pipeline", external: true },
    { name: "This site", detail: "naveen-s.vercel.app", href: "https://naveen-s.vercel.app", external: true },
];

export default function LinksPage() {
    return (
        <main id="main-content" className="min-h-screen">
            <div className="max-w-3xl mx-auto px-6 pt-40 pb-32">
                <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-4">Links</p>
                <h1 className="text-4xl md:text-6xl font-serif font-bold text-zinc-900 dark:text-white tracking-tight mb-6">
                    Find me here
                </h1>
                <p className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed mb-16">
                    Everywhere I am on the internet — one page.
                </p>

                <ul className="divide-y divide-zinc-200 dark:divide-white/10 border-t border-b border-zinc-200 dark:border-white/10">
                    {links.map((link) => (
                        <li key={link.name}>
                            <a
                                href={link.href}
                                {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                                className="py-5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6 group"
                            >
                                <span className="sm:w-48 shrink-0 font-medium text-zinc-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                    {link.name}
                                </span>
                                <span className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{link.detail}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </main>
    );
}
