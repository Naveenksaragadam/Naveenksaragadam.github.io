import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Blog | Naveen Saragadam",
    description: "Thoughts, stories, and ideas from Naveen Saragadam on AI, Generative AI, and data engineering.",
    alternates: { canonical: "https://naveen-s.vercel.app/blog" },
    openGraph: { url: "https://naveen-s.vercel.app/blog" },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
