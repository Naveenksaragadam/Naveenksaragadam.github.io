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
import CookieBanner from "./components/CookieBanner";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

const siteUrl = "https://naveen-s.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Naveen Saragadam | Senior AI Forward Deployed Engineer",
  description: "Senior AI Forward Deployed Engineer with 14+ years across AI, Generative AI, Agentic AI and data platform engineering. Palantir (Phoenix, AZ), JPMC, GEICO, AT&T, NTT Data. Python, LangChain, LangGraph, RAG, MCP, PySpark, Databricks.",
  openGraph: {
    title: "Naveen Saragadam | Senior AI Forward Deployed Engineer",
    description: "Senior AI Forward Deployed Engineer with 14+ years across AI, Generative AI, Agentic AI and data platform engineering. Palantir (Phoenix, AZ), JPMC, GEICO, AT&T, NTT Data.",
    url: "https://naveen-s.vercel.app",
    siteName: "Naveen Saragadam",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Naveen Saragadam, Senior AI Forward Deployed Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Naveen Saragadam | Senior AI Forward Deployed Engineer",
    description: "Senior AI Forward Deployed Engineer with 14+ years across AI, Generative AI, Agentic AI and data platform engineering.",
    images: ["/og-image.jpg"],
  },
};

// Structured data: Person + WebSite + the three selected-work projects as
// CreativeWork. Kept in one graph so crawlers get the whole picture.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: "Naveen Saragadam",
      url: siteUrl,
      jobTitle: "Senior AI Forward Deployed Engineer",
      address: { "@type": "PostalAddress", addressLocality: "Phoenix", addressRegion: "AZ", addressCountry: "US" },
      sameAs: [
        "https://www.linkedin.com/in/naveens0519",
        "https://github.com/Naveenksaragadam",
      ],
      knowsAbout: [
        "Generative AI", "Agentic AI", "Retrieval-Augmented Generation",
        "Large Language Models", "Data Engineering", "Apache Spark",
        "Databricks", "Python", "LangChain", "Model Context Protocol",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Naveen Saragadam",
      author: { "@id": `${siteUrl}/#person` },
      inLanguage: "en-US",
    },
    {
      "@type": "CreativeWork",
      name: "Formula 1 Racing Analytics Platform",
      url: "https://github.com/Naveenksaragadam/f1_pipeline",
      author: { "@id": `${siteUrl}/#person` },
      description: "Production-grade platform processing 70+ years of Formula 1 race data (10M+ records) with sub-second analytics using ClickHouse, Airflow, and MinIO.",
    },
    {
      "@type": "CreativeWork",
      name: "SQL Data Warehouse",
      url: "https://github.com/Naveenksaragadam/sql-data-warehouse-project",
      author: { "@id": `${siteUrl}/#person` },
      description: "Robust PostgreSQL data warehouse implementation using a star schema to support business intelligence and analytics workloads.",
    },
    {
      "@type": "CreativeWork",
      name: "HR Analytics Dashboard",
      url: "https://public.tableau.com/views/HRDashboard2_17455649649000/HRSummary",
      author: { "@id": `${siteUrl}/#person` },
      description: "Interactive Tableau dashboard for exploring workforce trends and the key performance indicators that inform HR decisions.",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${playfair.variable} ${jetbrains.variable} font-sans antialiased`} suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <Providers>
          <SmoothScroll>
            <GlobalBackground />
            {children}
            <Footer />
            <ContactModalWrapper />
            <CookieBanner />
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
