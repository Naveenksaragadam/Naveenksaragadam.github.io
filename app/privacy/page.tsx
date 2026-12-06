import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Privacy Policy | Naveen Saragadam",
    description: "How this site handles your data — what it collects, what it doesn't, and why.",
    alternates: { canonical: "https://naveen-s.vercel.app/privacy" },
    openGraph: { url: "https://naveen-s.vercel.app/privacy" },
};

const sections: { heading: string; body: string[] }[] = [
    {
        heading: "What this site collects",
        body: [
            "Almost nothing. There is no account, no sign-in, and no database on this site that stores your details — except the ones below.",
            "If you send a message through the contact form, I collect the name, email, and message you enter, plus a phone number if you choose to share one. It is sent to my inbox so I can reply. It is not stored in a database, and I do not share it with anyone.",
            "If you sign the guestbook, I collect the first name, last name, and message you enter, and store them in a database so your note stays on the page. Your entry is public: anyone visiting the guestbook can read it, shown as your first name plus your last-name initial only. I can delete any entry. If you signed and want your entry removed, write to me and I will delete it.",
            "If you book a call, Calendly collects the name and email you enter, so the booking can happen. That data is handled under Calendly's privacy policy.",
            "If you email me, your email address comes to my inbox, and I reply from there.",
        ],
    },
    {
        heading: "Analytics",
        body: [
            "This site uses Vercel Analytics, which counts page views in aggregate. It does not use cookies, does not track you across sites, and does not collect personal data.",
            "It also counts a few anonymous actions in aggregate — resume downloads, project visits, guestbook signs, and contact or booking opens — so I can see which parts of the site are useful. These events carry no name, email, or identifier.",
        ],
    },
    {
        heading: "On your device only",
        body: [
            "Your theme choice (dark or light) is saved in your browser's local storage, on your device. It never leaves your device.",
            "If the GitHub contribution graph fails to load, the site may reuse its last good copy from your browser for up to a day, so the page still shows something instead of an error. That copy also stays on your device.",
        ],
    },
    {
        heading: "Third parties",
        body: [
            "A few things on this site come from elsewhere, and each has its own policy: fonts load from Google Fonts, technology icons load from the Simple Icons CDN, messages are sent through Resend, bookings run through Calendly, bot checks run through Cloudflare Turnstile, and outbound links go to LinkedIn and GitHub.",
        ],
    },
    {
        heading: "What I don't do",
        body: [
            "No ads. No third-party trackers. I don't sell, rent, or share your data with anyone — there is nothing to share.",
        ],
    },
    {
        heading: "Changes",
        body: [
            "If this policy changes, the date below changes with it. Questions about any of this — write to naveens0519@gmail.com.",
        ],
    },
];

export default function PrivacyPage() {
    return (
        <main id="main-content" className="min-h-screen">
            <div className="max-w-3xl mx-auto px-6 pt-40 pb-32">
                <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-4">Privacy Policy</p>
                <h1 className="text-4xl md:text-6xl font-serif font-bold text-zinc-900 dark:text-white tracking-tight mb-6">
                    Privacy, in plain words
                </h1>
                <p className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed mb-16">
                    This is a personal site. It collects as little as possible — here is exactly what, and why.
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
                    The full cookie detail — including the cookies Calendly sets when you book — is on the{" "}
                    <Link href="/cookies" className="text-zinc-900 dark:text-white underline underline-offset-4 decoration-zinc-300 dark:decoration-white/30 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                        Cookie Policy
                    </Link>{" "}
                    page.
                </p>

                <p className="text-sm text-zinc-500 dark:text-zinc-600">Last updated: December 5, 2026</p>
            </div>
        </main>
    );
}
