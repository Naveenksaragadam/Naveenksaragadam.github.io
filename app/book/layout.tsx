import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Book a Call | Naveen Saragadam",
    description: "Book a 30-minute call with Naveen Saragadam, or send a message. Talk data engineering, Generative AI, Agentic AI, or a role.",
    alternates: { canonical: "https://naveen-s.vercel.app/book" },
    openGraph: { url: "https://naveen-s.vercel.app/book" },
};

export default function BookLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
