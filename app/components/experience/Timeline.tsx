'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import Image from 'next/image'
import PinnedSection from "../PinnedSection"

const experiences = [
    {
        company: "Palantir",
        location: "Phoenix, AZ (Hybrid)",
        role: "Senior AI Forward Deployed Engineer / Generative AI Engineer",
        period: "Oct 2024 – Present",
        logo: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'><rect width='100' height='100' rx='20' fill='%23111d2e'/><text x='50' y='62' font-family='serif' font-size='36' font-weight='bold' fill='white' text-anchor='middle'>P</text></svg>",
        logoScale: "scale-100",
        logoPadding: "py-2",
        description: "Designed and developed enterprise Generative AI applications using Python, LLMs, LangChain and LlamaIndex, and architected RAG solutions connecting LLMs with enterprise documents, databases and knowledge repositories.",
        achievements: [
            "Architected Retrieval-Augmented Generation (RAG) solutions and end-to-end document ingestion workflows — PDF parsing, chunking, embeddings and vector indexing — with semantic and hybrid search and retrieval reranking.",
            "Designed agentic AI workflows using LangGraph, LangChain, tool calling, function calling, MCP (Model Context Protocol) and multi-agent orchestration to execute multi-step business processes.",
            "Applied prompt engineering and LLM fine-tuning, and implemented AI evaluation covering groundedness, faithfulness, citation accuracy and hallucination detection with RAGAS, TruLens and LangSmith."
        ],
        tech: [
            { name: "Python", slug: "python", color: "3776AB" },
            { name: "LangChain", slug: "langchain", color: "000000" },
            { name: "Azure OpenAI", slug: "microsoftazure", color: "0078D4" },
            { name: "Amazon Bedrock", slug: "amazonwebservices", color: "FF9900" },
            { name: "FastAPI", slug: "fastapi", color: "009688" },
            { name: "Docker", slug: "docker", color: "2496ED" }
        ]
    },
    {
        company: "JPMC",
        location: "Jersey City, NJ",
        role: "AI/ML Engineer / Data Engineer",
        period: "Nov 2022 – Sep 2024",
        logo: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'><rect width='100' height='100' rx='20' fill='%230a2a4a'/><text x='50' y='62' font-family='serif' font-size='24' font-weight='bold' fill='white' text-anchor='middle'>JPM</text></svg>",
        logoScale: "scale-100",
        logoPadding: "py-2",
        description: "Designed and developed enterprise AI/ML solutions supporting financial services, risk analytics, customer intelligence and data-driven business operations.",
        achievements: [
            "Built data-processing applications using Python, SQL, PySpark, Scala and Apache Spark for high-volume financial and transactional datasets.",
            "Designed scalable ETL/ELT pipelines and feature engineering workflows to prepare structured financial datasets for ML model development and inference.",
            "Implemented model experimentation and lifecycle management with MLflow, and supported model deployment, batch scoring and REST API-based inference."
        ],
        tech: [
            { name: "Python", slug: "python", color: "3776AB" },
            { name: "PySpark", slug: "apachespark", color: "E25A1C" },
            { name: "Scala", slug: "scala", color: "DC322F" },
            { name: "Azure Databricks", slug: "databricks", color: "FF3621" },
            { name: "MLflow", slug: "mlflow", color: "0194E2" },
            { name: "Snowflake", slug: "snowflake", color: "29B5E8" }
        ]
    },
    {
        company: "GEICO",
        location: "Dallas, TX",
        role: "Senior AI/ML Engineer – Cloud Data Engineer",
        period: "Oct 2021 – Oct 2022",
        logo: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'><rect width='100' height='100' rx='20' fill='%230054a4'/><text x='50' y='62' font-family='serif' font-size='28' font-weight='bold' fill='white' text-anchor='middle'>G</text></svg>",
        logoScale: "scale-100",
        logoPadding: "py-2",
        description: "Designed and developed scalable ETL/ELT pipelines using Python, SQL, PySpark and Apache Spark to process insurance data — policy, claims, customer and operational information.",
        achievements: [
            "Built cloud-based ingestion and transformation workflows using AWS S3, AWS Glue, Amazon EMR and AWS Lambda.",
            "Prepared structured datasets and performed feature engineering to support ML, fraud detection, risk assessment, claims analysis and predictive analytics.",
            "Improved pipeline performance through Spark optimization, partitioning, incremental processing and SQL tuning, with data quality checks and production monitoring."
        ],
        tech: [
            { name: "Python", slug: "python", color: "3776AB" },
            { name: "PySpark", slug: "apachespark", color: "E25A1C" },
            { name: "AWS", slug: "amazonwebservices", color: "FF9900" },
            { name: "Scikit-learn", slug: "scikitlearn", color: "F7931E" },
            { name: "Redshift", slug: "amazonredshift", color: "8C4F93" },
            { name: "Lambda", slug: "awslambda", color: "FF9900" }
        ]
    },
    {
        company: "AT&T",
        location: "New York, NY",
        role: "Senior Cloud Data Engineer",
        period: "May 2018 – Sep 2021",
        logo: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'><rect width='100' height='100' rx='20' fill='%2300a8e0'/><text x='50' y='62' font-family='sans-serif' font-size='22' font-weight='bold' fill='white' text-anchor='middle'>AT&amp;T</text></svg>",
        logoScale: "scale-100",
        logoPadding: "py-2",
        description: "Designed and developed scalable data engineering solutions to process large volumes of telecommunications data — subscriber, network usage, billing and operational records.",
        achievements: [
            "Built and maintained ETL/ELT pipelines using Python, SQL, PySpark and Apache Spark, with batch and real-time ingestion via Kafka, NiFi, Sqoop and Flume.",
            "Developed distributed data-processing workflows using Hadoop, HDFS, Hive, MapReduce and Spark SQL for large-scale structured and semi-structured datasets.",
            "Supported cloud migration and data platform modernization, moving legacy workloads to AWS, Azure and Google Cloud."
        ],
        tech: [
            { name: "Python", slug: "python", color: "3776AB" },
            { name: "Apache Spark", slug: "apachespark", color: "E25A1C" },
            { name: "Kafka", slug: "apachekafka", color: "231F20" },
            { name: "Hadoop", slug: "apachehadoop", color: "66CCFF" },
            { name: "Azure", slug: "microsoftazure", color: "0078D4" },
            { name: "Airflow", slug: "apacheairflow", color: "017CEE" }
        ]
    },
    {
        company: "NTT Data",
        location: "Plano, TX (Healthcare)",
        role: "Data Engineer – ML & Risk Analytics",
        period: "Oct 2015 – May 2018",
        logo: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'><rect width='100' height='100' rx='20' fill='%230070c0'/><text x='50' y='62' font-family='sans-serif' font-size='20' font-weight='bold' fill='white' text-anchor='middle'>NTT</text></svg>",
        logoScale: "scale-100",
        logoPadding: "py-2",
        description: "Developed enterprise data integration and ETL pipelines to process healthcare information from claims, member, provider, eligibility and operational systems.",
        achievements: [
            "Built data transformation workflows using Python, SQL, PySpark and Apache Spark to cleanse, standardize, validate and integrate healthcare datasets.",
            "Designed data models, staging tables, fact tables and dimension tables to support healthcare reporting, BI and analytical applications.",
            "Implemented data quality, validation and reconciliation processes to catch missing records, duplicate claims and source-to-target discrepancies."
        ],
        tech: [
            { name: "Python", slug: "python", color: "3776AB" },
            { name: "PySpark", slug: "apachespark", color: "E25A1C" },
            { name: "SQL", slug: "postgresql", color: "4169E1" },
            { name: "Hadoop", slug: "apachehadoop", color: "66CCFF" },
            { name: "Tableau", slug: "tableau", color: "E97627" },
            { name: "SQL Server", slug: "microsoftsqlserver", color: "CC2927" }
        ]
    },
    {
        company: "NTT Data",
        location: "Bengaluru, India",
        role: "Big Data Engineer",
        period: "Jun 2012 – Oct 2015",
        logo: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'><rect width='100' height='100' rx='20' fill='%230070c0'/><text x='50' y='62' font-family='sans-serif' font-size='20' font-weight='bold' fill='white' text-anchor='middle'>NTT</text></svg>",
        logoScale: "scale-100",
        logoPadding: "py-2",
        description: "Developed backend application components using Python, Django and Flask, and built reusable Python modules for data processing, automation and application support.",
        achievements: [
            "Designed SQL queries and database integration components to manage application data using MySQL and relational databases.",
            "Developed backend services and REST API integrations, processing structured data using JSON and XML with validation, transformation and error handling.",
            "Performed application debugging, unit testing, SQL troubleshooting and performance improvements across the SDLC in Linux environments."
        ],
        tech: [
            { name: "Python", slug: "python", color: "3776AB" },
            { name: "Django", slug: "django", color: "092E20" },
            { name: "Flask", slug: "flask", color: "000000" },
            { name: "MySQL", slug: "mysql", color: "4479A1" },
            { name: "Linux", slug: "linux", color: "FCC624" },
            { name: "Git", slug: "git", color: "F05032" }
        ]
    }
]

export default function Timeline({ featuredOnly = false }: { featuredOnly?: boolean }) {
    // Journey page shows only the two headline roles; everywhere else
    // (home, etc.) shows the full history.
    const shown = featuredOnly
        ? experiences.filter((e) => e.company === "Palantir" || e.company === "JPMC")
        : experiences
    const containerRef = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start 50%", "end 50%"]
    })

    const height = useTransform(scrollYProgress, [0, 1], ["0%", "100%"])

    return (
        <section className="relative w-full max-w-[1400px] mx-auto px-6 md:pl-12 md:pr-4 py-32">

            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className={`flex flex-col items-center ${featuredOnly ? "mb-28" : "mb-40"}`}
            >
                <div className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-2">Professional Journey</div>
                <h2 className="text-4xl md:text-7xl font-serif font-bold text-zinc-900 dark:text-white text-center tracking-tight">
                    Work &amp; <span className="bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent">Experience</span>
                </h2>
            </motion.div>

            <div ref={containerRef} className="relative">
                <div className="absolute inset-0 grid grid-cols-1 md:grid-cols-[180px_4rem_1fr] items-stretch pointer-events-none">
                    <div />
                    <div className="hidden md:flex flex-col items-center relative w-full">
                        <div className="absolute top-7 bottom-7 w-1.5 bg-zinc-300 dark:bg-zinc-800 rounded-full" />
                        <div className="absolute top-7 bottom-7 w-1.5 rounded-full overflow-hidden">
                            <motion.div
                                style={{ height }}
                                className="absolute top-0 left-0 w-full overflow-hidden"
                            >
                                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-blue-500 via-purple-500 to-pink-500" />
                            </motion.div>
                        </div>
                        <div className="sticky top-1/2 -translate-y-1/2 z-50">
                            <div className="relative w-14 h-14 rounded-full border-2 border-zinc-200 dark:border-white/10 bg-white dark:bg-[#050505] shadow-[0_0_30px_rgba(59,130,246,0.3)] flex items-center justify-center">
                                <div className="absolute inset-0 rounded-full bg-blue-500/10 dark:bg-blue-500/5 animate-pulse" />
                                <div className="relative w-8 h-8 rounded-lg overflow-hidden bg-zinc-900/10 dark:bg-transparent flex items-center justify-center p-0.5">
                                    <Image src="/logo.png" alt="NS" fill className="object-contain invert dark:invert-0 transition-all duration-300" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className={`relative z-10 ${featuredOnly ? "space-y-20" : "space-y-24"}`}>
                    {shown.map((exp, i) => (
                        <PinnedSection key={i} hold="tight">
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-10%" }}
                            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                            className="relative grid grid-cols-1 md:grid-cols-[180px_4rem_1fr] gap-0 items-start"
                        >
                            {/* Left Column: Date & Company */}
                            <div className="md:text-right pr-4 pt-2">
                                <h4 className="text-zinc-500 font-mono text-[10px] font-bold tracking-[0.2em] uppercase mb-4 leading-none">
                                    {exp.period}
                                </h4>
                                <div className="flex flex-col md:items-end gap-3">
                                    <h3 className="text-2xl md:text-3xl font-serif text-zinc-900 dark:text-white leading-tight">
                                        {exp.company}
                                    </h3>
                                    <div className={`rounded-xl bg-white dark:bg-zinc-100 border border-zinc-200 dark:border-zinc-200 flex items-center justify-center shrink-0 overflow-hidden shadow-sm h-14 w-auto min-w-[3.5rem] px-3`}>
                                        <img
                                            src={exp.logo}
                                            alt={exp.company}
                                            className={`h-full w-auto object-contain ${exp.logoPadding || 'py-2'} ${exp.logoScale || 'scale-100'}`}
                                        />
                                    </div>
                                </div>
                                {!(featuredOnly && exp.company === "Palantir") && (
                                    <div className="flex md:justify-end gap-2 mt-4 text-zinc-500 text-[11px] font-medium uppercase tracking-wide">
                                        <span>{exp.location}</span>
                                    </div>
                                )}
                            </div>

                            {/* Center Spacer for Spine */}
                            <div className="hidden md:block w-16" />

                            {/* Right Column: Role & Content */}
                            <div className="pl-0 md:pl-12 mt-8 md:mt-0">
                                <h3 className="text-3xl font-serif text-zinc-900 dark:text-white mb-4 block md:hidden">{exp.company}</h3>
                                <h4 className="text-xl md:text-2xl font-sans font-bold text-zinc-800 dark:text-zinc-100 mb-6 tracking-tight">
                                    {exp.role}
                                </h4>

                                <motion.div
                                    whileHover={{ scale: 1.02, y: -5, boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.25), 0 8px 10px -6px rgb(0 0 0 / 0.25)" }}
                                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                                    className="group relative overflow-hidden space-y-8 bg-white/80 dark:bg-[#0d1117]/80 border border-zinc-200/50 dark:border-white/10 rounded-3xl p-8 md:p-10 max-w-5xl shadow-xl dark:shadow-2xl backdrop-blur-md transition-colors duration-300"
                                >
                                    <div className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full blur-[100px] bg-blue-600 opacity-0 group-hover:opacity-25 transition-opacity duration-700 pointer-events-none" />
                                    <p className="text-zinc-600 dark:text-zinc-400 text-base md:text-lg leading-relaxed max-w-4xl text-justify">
                                        {exp.description}
                                    </p>

                                    <ul className="space-y-4 max-w-4xl">
                                        {exp.achievements.map((item, idx) => (
                                            <li key={idx} className="flex items-start gap-4 text-zinc-600 dark:text-zinc-400 text-[15px] leading-relaxed group pr-12 md:pr-24 text-justify [text-justify:inter-word]">
                                                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700 group-hover:bg-blue-500 transition-colors shrink-0" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="flex flex-wrap gap-2 pt-4 border-t border-zinc-100 dark:border-white/5">
                                        {exp.tech.map((t) => (
                                            <span key={t.name} className="flex items-center gap-2.5 px-4 py-2 bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-xl text-[11px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300 hover:border-blue-500/30 hover:bg-zinc-50 dark:hover:bg-blue-500/5 transition-colors duration-300 cursor-default">
                                                <img
                                                    src={`https://cdn.simpleicons.org/${t.slug}/${t.color}`}
                                                    alt={t.name}
                                                    className="w-4 h-4 object-contain shadow-sm"
                                                />
                                                {t.name}
                                            </span>
                                        ))}
                                    </div>
                                </motion.div>
                            </div>
                        </motion.div>
                        </PinnedSection>
                    ))}
                </div>
            </div>
        </section>
    )
}
