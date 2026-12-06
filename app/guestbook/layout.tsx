import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Guestbook | Naveen Saragadam",
    description: "Leave a message in Naveen Saragadam's guestbook.",
    alternates: { canonical: "https://naveen-s.vercel.app/guestbook" },
    openGraph: { url: "https://naveen-s.vercel.app/guestbook" },
};

export default function GuestbookLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
