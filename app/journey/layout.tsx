import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Journey | Naveen Saragadam",
    description: "Naveen Saragadam's journey across 14+ years of data and AI engineering: Palantir (Phoenix, AZ), JPMC, GEICO, AT&T, NTT Data. Roles, timeline, education, and open-source contributions.",
    alternates: { canonical: "https://naveen-s.vercel.app/journey" },
    openGraph: { url: "https://naveen-s.vercel.app/journey" },
};

export default function JourneyLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
