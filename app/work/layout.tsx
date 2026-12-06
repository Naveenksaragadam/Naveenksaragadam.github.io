import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Work | Naveen Saragadam",
    description: "Selected work by Naveen Saragadam: F1 Racing Analytics, SQL Data Warehouse, and HR Analytics Dashboard. Data engineering and AI projects.",
    alternates: { canonical: "https://naveen-s.vercel.app/work" },
    openGraph: { url: "https://naveen-s.vercel.app/work" },
};

export default function WorkLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
