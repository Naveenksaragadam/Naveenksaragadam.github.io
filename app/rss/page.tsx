import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "RSS | Naveen Saragadam",
    description: "The RSS feed for Naveen Saragadam's blog — new posts, in your reader.",
    alternates: { canonical: "https://naveen-s.vercel.app/rss" },
    openGraph: { url: "https://naveen-s.vercel.app/rss" },
};

export default function RssPage() {
    return (
        <main id="main-content" className="min-h-screen">
            <div className="max-w-3xl mx-auto px-6 pt-40 pb-32">
                <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-4">RSS</p>
                <h1 className="text-4xl md:text-6xl font-serif font-bold text-zinc-900 dark:text-white tracking-tight mb-6">
                    The feed
                </h1>
                <p className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed mb-8">
                    RSS is the quiet way to follow a site — new posts show up in your reader, no account, no
                    algorithm, no inbox noise.
                </p>
                <div className="space-y-4 text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    <p>
                        The blog is coming soon, so there are no posts — and no feed items — yet. When the first
                        posts go live, the feed will be published here and announced on the blog page.
                    </p>
                    <p>
                        Until then, the{" "}
                        <Link href="/blog" className="text-zinc-900 dark:text-white underline underline-offset-4 decoration-zinc-300 dark:decoration-white/30 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                            blog page
                        </Link>{" "}
                        is the place to check back.
                    </p>
                </div>
            </div>
        </main>
    );
}
