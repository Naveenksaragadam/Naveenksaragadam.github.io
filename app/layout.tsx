import type { Metadata } from "next";
import { Inter, Playfair_Display, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import SmoothScroll from "./components/SmoothScroll";
import { Providers } from "./components/Providers";
import Footer from "./components/Footer";
import Logo from "./components/Logo";
import GlobalMenu from "./components/GlobalMenu";
import Navbar from "./components/Navbar";
import GlobalBackground from "./components/GlobalBackground";
import { Analytics } from "@vercel/analytics/next";
import ContactModalWrapper from "./components/ContactModalWrapper";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  title: "Naveen Saragadam | Senior AI Forward Deployed Engineer",
  description: "Senior AI Forward Deployed Engineer with 14+ years across AI, Generative AI, Agentic AI and data platform engineering. Palantir (Phoenix, AZ), JPMC, GEICO, AT&T, NTT Data. Python, LangChain, LangGraph, RAG, MCP, PySpark, Databricks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${playfair.variable} ${jetbrains.variable} font-sans antialiased`} suppressHydrationWarning>
        {/* Scroll sentinel for the living logo: the Logo observes this
            1px mark at the top of the page and shrinks once it has
            moved 80px past the top edge (rootMargin +80px). */}
        <div aria-hidden="true" id="top-sentinel" className="pointer-events-none absolute left-0 top-0 h-px w-px" />
        <Providers>
          <SmoothScroll>
            <GlobalBackground />
            {children}
            <Footer />
            <ContactModalWrapper />
            <Logo />
            <GlobalMenu />
            <Navbar />
          </SmoothScroll>
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}
