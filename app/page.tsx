import ClientHome from "./components/ClientHome";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "https://naveen-s.vercel.app/" },
};

export default function Home() {
  return <ClientHome />;
}
