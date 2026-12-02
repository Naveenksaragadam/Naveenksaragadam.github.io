'use client'

import { motion } from 'framer-motion'
import { Github, Linkedin, Mail, MapPin, ArrowDownRight, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { useModal } from '../Providers'

const disciplines = [
    { number: '01', label: 'Data foundations', detail: 'Cloud · Lakehouse · Streaming' },
    { number: '02', label: 'Applied intelligence', detail: 'RAG · LLMs · Agentic workflows' },
    { number: '03', label: 'Production systems', detail: 'Python · APIs · Evaluation' },
]

export default function NewHero() {
    const { setIsContactModalOpen } = useModal()

    return (
        <section className="relative isolate w-full overflow-hidden px-6 pb-28 pt-36 md:px-12 md:pb-40 md:pt-44">
            <div aria-hidden="true" className="editorial-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-[75%] opacity-50" />
            <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-16 lg:grid-cols-[1.12fr_0.88fr] lg:items-end lg:gap-20">
                <motion.div
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10"
                >
                    <div className="mb-8 flex items-center gap-3">
                        <span className="h-px w-10 bg-[var(--accent)]" />
                        <span className="editorial-kicker">Engineer / Builder / Systems thinker</span>
                    </div>
                    <h2 className="editorial-display max-w-5xl text-[clamp(3.8rem,8.4vw,8.7rem)] leading-[0.91] text-[var(--foreground)]">
                        I build the<br />
                        systems behind<br />
                        <span className="relative inline-block italic text-[var(--accent)]">
                            intelligence.
                            <span aria-hidden="true" className="absolute -bottom-2 left-1 h-px w-[82%] bg-[var(--accent)] opacity-70" />
                        </span>
                    </h2>

                    <div className="mt-12 grid max-w-3xl grid-cols-1 gap-8 border-t border-[var(--line)] pt-7 sm:grid-cols-[1fr_auto]">
                        <div className="max-w-2xl space-y-5 text-base leading-[1.85] text-[var(--muted)] md:text-lg">
                            <p>
                                I&apos;m <strong className="font-medium text-[var(--foreground)]">Naveen Saragadam</strong>, a Senior AI Forward Deployed Engineer with <strong className="font-medium text-[var(--foreground)]">14+ years of experience</strong> designing, architecting, developing and deploying enterprise-scale AI, Generative AI and data platform solutions — currently at <strong className="font-medium text-[var(--foreground)]">Palantir in Phoenix, AZ</strong>.
                            </p>
                            <p>
                                I build enterprise Generative AI applications, RAG architectures and agentic AI workflows with <strong className="font-medium text-[var(--foreground)]">Python, LangChain, LangGraph, MCP, FastAPI and vector search</strong>, alongside data platforms built with <strong className="font-medium text-[var(--foreground)]">PySpark, Spark, Databricks and Kafka</strong>.
                            </p>
                            <div className="flex items-center gap-2 pt-1 text-sm text-[var(--muted)]">
                                <MapPin size={14} className="text-[var(--accent)]" />
                                <span>Phoenix, Arizona</span>
                                <span className="mx-1 text-[var(--subtle)]">/</span>
                                <span className="editorial-kicker !text-[0.6rem]">Available for meaningful problems</span>
                            </div>
                        </div>
                        <div className="flex items-end gap-3 sm:flex-col sm:items-center sm:justify-end">
                            <Link href="https://github.com/Naveenksaragadam" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="editorial-link flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)]">
                                <Github size={18} strokeWidth={1.6} />
                            </Link>
                            <Link href="https://linkedin.com/in/naveens0519" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="editorial-link flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)]">
                                <Linkedin size={18} strokeWidth={1.6} />
                            </Link>
                            <button type="button" onClick={() => setIsContactModalOpen(true)} aria-label="Open contact form" className="editorial-link flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)]">
                                <Mail size={18} strokeWidth={1.6} />
                            </button>
                        </div>
                    </div>

                    <div className="mt-10 flex flex-wrap gap-3">
                        <Link href="/work" className="inline-flex items-center gap-3 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-ink)] transition-transform hover:-translate-y-0.5">
                            Explore selected work <ArrowUpRight size={16} />
                        </Link>
                        <button type="button" onClick={() => setIsContactModalOpen(true)} className="inline-flex items-center gap-3 rounded-full border border-[var(--line-strong)] px-6 py-3 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)]">
                            Start a conversation <ArrowDownRight size={16} />
                        </button>
                    </div>
                </motion.div>

                <motion.aside
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                    aria-label="Engineering disciplines"
                    className="relative mx-auto w-full max-w-[600px] lg:mb-2"
                >
                    <div className="mb-4 flex items-center justify-between border-b border-[var(--line)] pb-3">
                        <span className="editorial-kicker">A systems view</span>
                        <span className="editorial-kicker">01 — 03</span>
                    </div>
                    <div className="relative overflow-hidden border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-7">
                        <div aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-[var(--line)]" />
                        <div aria-hidden="true" className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-[var(--line)]" />
                        <div className="relative mb-10 flex items-center justify-between">
                            <div>
                                <div className="editorial-kicker mb-2">From raw signals</div>
                                <div className="editorial-display text-4xl sm:text-5xl">To useful systems.</div>
                            </div>
                            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent)]/40 text-[var(--accent)]">
                                <ArrowUpRight size={20} />
                            </div>
                        </div>
                        <div className="relative space-y-3">
                            {disciplines.map((item, index) => (
                                <div key={item.number} className="group relative grid grid-cols-[2.5rem_1fr] gap-4 border-t border-[var(--line)] py-5">
                                    <span className="editorial-kicker pt-1 text-[var(--accent)]">{item.number}</span>
                                    <div>
                                        <div className="mb-1 flex items-center justify-between gap-3">
                                            <h3 className="text-lg font-medium tracking-tight text-[var(--foreground)] sm:text-xl">{item.label}</h3>
                                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] opacity-70 transition-transform group-hover:scale-150" />
                                        </div>
                                        <p className="text-sm text-[var(--muted)]">{item.detail}</p>
                                    </div>
                                    {index < disciplines.length - 1 && <span aria-hidden="true" className="absolute -bottom-2 left-[1.05rem] z-10 h-4 w-px bg-[var(--accent)]/50" />}
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-4">
                            <span className="editorial-kicker">Data → Intelligence → Impact</span>
                            <span className="editorial-kicker text-[var(--accent)]">Phoenix / AZ</span>
                        </div>
                    </div>
                    <p className="mt-4 text-right editorial-kicker">The craft is in making complexity useful.</p>
                </motion.aside>
            </div>
        </section>
    )
}