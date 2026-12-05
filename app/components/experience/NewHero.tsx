'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { Download, Github, Linkedin, Mail } from 'lucide-react'
import { trackEvent } from '@/lib/analytics'
import Image from 'next/image'
import Link from 'next/link'
import { useModal } from '../Providers'

// Primary action for the About Me hero: downloads the resume PDF.
// Same-origin link + download attribute, so it saves the file instead of
// opening it in the browser. Uses the site's pill language (fully round,
// one flat fill) and fires the same resume_download event as the footer.
function ResumeDownloadButton() {
    return (
        <a
            href="/resume.pdf"
            download="Naveen_Saragadam_Resume.pdf"
            onClick={() => trackEvent('resume_download')}
            className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-base font-medium transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_30px_-8px_rgba(0,0,0,0.4)] dark:hover:shadow-[0_0_30px_-8px_rgba(255,255,255,0.5)]"
        >
            <Download size={20} strokeWidth={1.5} className="transition-transform duration-300 group-hover:translate-y-0.5" />
            Download Resume
        </a>
    )
}

export default function NewHero() {
    const [activeIndex, setActiveIndex] = useState(0)
    const { setIsContactModalOpen } = useModal()

    const ROTATE_MS = 3500

    // Auto-rotate — resets on every change, so a manual click restarts the timer
    useEffect(() => {
        const timer = setTimeout(() => {
            setActiveIndex((prev) => (prev + 1) % 3)
        }, ROTATE_MS)
        return () => clearTimeout(timer)
    }, [activeIndex])

    const cards = [
        {
            id: 'build-ai',
            title: 'I Build AI',
            image: '/images/tile-build-ai.jpg',
            description: 'RAG · Agentic AI · MCP'
        },
        {
            id: 'engineer',
            title: 'I Engineer',
            image: '/images/tile-engineer.jpg',
            description: 'Python · PySpark · ETL/ELT Pipelines'
        },
        {
            id: 'optimize',
            title: 'I Deploy',
            image: '/images/tile-deploy.jpg',
            description: '14+ Years · AI & Data Platforms'
        }
    ]

    const getCardVariant = (index: number) => {
        const position = (index - activeIndex + 3) % 3

        if (position === 0) {
            return { x: 0, scale: 1, rotateY: 0, zIndex: 30, opacity: 1, filter: "brightness(1.1)" }
        } else if (position === 1) {
            return { x: 180, scale: 0.85, rotateY: -15, zIndex: 20, opacity: 0.7, filter: "brightness(0.6)" }
        } else {
            return { x: -180, scale: 0.85, rotateY: 15, zIndex: 20, opacity: 0.7, filter: "brightness(0.6)" }
        }
    }

    // --- Apple-style pinned scroll (desktop only) ---
    // The hero pins for ~2 screens of scrolling while its content reveals
    // in stages driven by scroll progress, then fades out into the Timeline.
    // Mobile and reduced-motion users get the normal scrolling version below.
    // NOTE: default to SHOWING the pin (hide only once reduced motion is
    // confirmed). The scroll target must be visible from the first render —
    // starting it as display:none breaks useScroll's measurement and the
    // pin/stages never engage.
    const pinRef = useRef<HTMLDivElement>(null)
    const reduceMotion = useReducedMotion()
    const hidePinned = reduceMotion === true
    const { scrollYProgress } = useScroll({ target: pinRef, offset: ["start start", "end end"] })

    // Stage 1 — badge + headline: visible on landing (scroll progress 0),
    // so /journey never opens on an empty screen. The pin still stages
    // the bio, socials, and cards below.
    const badgeOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 1])
    const badgeY = useTransform(scrollYProgress, [0, 0.08], [0, 0])
    const headlineOpacity = useTransform(scrollYProgress, [0.06, 0.18], [1, 1])
    const headlineY = useTransform(scrollYProgress, [0.06, 0.18], [0, 0])
    // The neon title lights up a beat after the headline lands
    const neonOpacity = useTransform(scrollYProgress, [0.14, 0.26], [0.4, 1])
    const neonScale = useTransform(scrollYProgress, [0.14, 0.26], [0.96, 1])
    // Stage 2 — bio paragraph 1 (14+ years, Palantir)
    const bio1Opacity = useTransform(scrollYProgress, [0.28, 0.42], [0, 1])
    const bio1Y = useTransform(scrollYProgress, [0.28, 0.42], [20, 0])
    // Stage 3 — bio paragraph 2 (the stack)
    const bio2Opacity = useTransform(scrollYProgress, [0.44, 0.58], [0, 1])
    const bio2Y = useTransform(scrollYProgress, [0.44, 0.58], [20, 0])
    // Stage 4 — social links
    const socialsOpacity = useTransform(scrollYProgress, [0.6, 0.72], [0, 1])
    const socialsY = useTransform(scrollYProgress, [0.6, 0.72], [16, 0])
    // Carousel settles in alongside the headline
    const cardOpacity = useTransform(scrollYProgress, [0.1, 0.3], [0, 1])
    const cardX = useTransform(scrollYProgress, [0.1, 0.3], [60, 0])
    const cardScale = useTransform(scrollYProgress, [0.1, 0.3], [0.92, 1])
    // Exit — the whole hero drifts up and fades as the pin releases
    const exitOpacity = useTransform(scrollYProgress, [0.86, 1], [1, 0])
    const exitY = useTransform(scrollYProgress, [0.86, 1], [0, -40])
    const exitScale = useTransform(scrollYProgress, [0.86, 1], [1, 0.97])

    return (
        <>
            {/* Pinned desktop version — scroll-driven stages */}
            <div ref={pinRef} className={`relative h-[300vh] ${hidePinned ? "hidden" : "hidden lg:block"}`}>
                <div className="sticky top-0 h-screen overflow-hidden flex items-center justify-center px-6 md:px-12">
                    <motion.div
                        style={{ opacity: exitOpacity, y: exitY, scale: exitScale }}
                        className="max-w-[1400px] w-full grid grid-cols-2 gap-8 items-center z-10"
                    >
                        {/* Left Column: Content */}
                        <div className="space-y-8">
                            <div className="space-y-4">
                                <motion.span
                                    style={{ opacity: badgeOpacity, y: badgeY }}
                                    className="inline-block px-4 py-1.5 rounded-full text-xs font-mono font-medium tracking-[0.2em] text-purple-600 dark:text-purple-300 bg-purple-500/5 dark:bg-purple-500/10 border border-purple-500/10 dark:border-purple-500/20 backdrop-blur-sm"
                                >
                                    MORE ABOUT ME
                                </motion.span>
                                <motion.h1
                                    style={{ opacity: headlineOpacity, y: headlineY }}
                                    className="text-5xl md:text-7xl lg:text-8xl font-serif font-medium text-zinc-900 dark:text-white leading-[1.05] tracking-tight"
                                >
                                    I'm Naveen,<br />
                                    an AI<br />
                                    <motion.span
                                        style={{ opacity: neonOpacity, scale: neonScale }}
                                        className="neon-sign relative mt-2 inline-block whitespace-nowrap align-top text-[1.75rem] leading-[1.2] sm:text-5xl lg:text-[3.4rem]"
                                    >
                                        <span aria-hidden="true" className="neon-halo">Forward Deployed Engineer</span>
                                        <span aria-hidden="true" className="neon-halo-wide">Forward Deployed Engineer</span>
                                        <span className="neon-tube relative italic">Forward Deployed Engineer</span>
                                    </motion.span>
                                </motion.h1>
                            </div>

                            <motion.p
                                style={{ opacity: bio1Opacity, y: bio1Y }}
                                className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 font-light leading-relaxed max-w-xl"
                            >
                                I'm <span className="text-zinc-900 dark:text-zinc-200 font-normal">Naveen Saragadam</span>, a Senior AI Forward Deployed Engineer with <span className="text-zinc-900 dark:text-zinc-200 font-normal">14+ years of experience</span> designing, architecting, developing and deploying enterprise-scale AI, Generative AI and data platform solutions — currently at <span className="text-zinc-900 dark:text-zinc-200 font-normal">Palantir</span>.
                            </motion.p>

                            <motion.p
                                style={{ opacity: bio2Opacity, y: bio2Y }}
                                className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 font-light leading-relaxed max-w-xl"
                            >
                                I build enterprise Generative AI applications, RAG architectures and agentic AI workflows with <span className="text-zinc-900 dark:text-zinc-200 font-normal">Python, LangChain, LangGraph, MCP, FastAPI and vector search</span>, and enterprise data platforms with <span className="text-zinc-900 dark:text-zinc-200 font-normal">PySpark, Spark, Databricks and Kafka</span>.
                            </motion.p>

                            {/* Download Resume — always visible on landing,
                                outside the scroll-staged socials row below. */}
                            <div>
                                <ResumeDownloadButton />
                            </div>

                            <motion.div
                                style={{ opacity: socialsOpacity, y: socialsY }}
                                className="flex flex-wrap items-center gap-x-6 gap-y-5 pt-6"
                            >
                                <Link href="https://github.com/Naveenksaragadam" target="_blank" className="p-3 rounded-full bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-200 dark:border-white/5 hover:border-zinc-300 dark:hover:border-white/20 transition-all duration-300 group">
                                    <Github size={22} className="text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors" strokeWidth={1.5} />
                                </Link>
                                <Link href="https://linkedin.com/in/naveens0519" target="_blank" className="p-3 rounded-full bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-200 dark:border-white/5 hover:border-zinc-300 dark:hover:border-white/20 transition-all duration-300 group">
                                    <Linkedin size={22} className="text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors" strokeWidth={1.5} />
                                </Link>
                                <button
                                    onClick={() => setIsContactModalOpen(true)}
                                    className="p-3 rounded-full bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-200 dark:border-white/5 hover:border-zinc-300 dark:hover:border-white/20 transition-all duration-300 group"
                                >
                                    <Mail size={22} className="text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors" strokeWidth={1.5} />
                                </button>
                            </motion.div>
                        </div>

                        {/* Right Column: Dynamic 3D Carousel */}
                        <motion.div
                            style={{ opacity: cardOpacity, x: cardX, scale: cardScale }}
                            className="relative h-[450px] w-full flex items-center justify-center perspective-[1200px] overflow-visible"
                        >
                            {cards.map((card, index) => (
                                <motion.div
                                    key={card.id}
                                    animate={getCardVariant(index)}
                                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                                    className="absolute top-0 w-[240px] h-[320px] md:w-[260px] md:h-[360px] bg-white dark:bg-zinc-900 rounded-[24px] overflow-hidden border border-zinc-200 dark:border-white/10 shadow-2xl origin-center transform-style-3d cursor-pointer"
                                    onClick={() => setActiveIndex(index)}
                                >
                                    <div className="relative w-full h-full">
                                        <Image src={card.image} alt="" fill className="object-cover" sizes="260px" />
                                        <div className="absolute inset-0 flex flex-col items-center justify-end pb-8 p-6 bg-gradient-to-t from-black/90 via-black/20 to-transparent">
                                            <span className="text-white/90 font-serif text-3xl italic tracking-wide mb-2">{card.title}</span>
                                            <span className="text-white/50 font-mono text-xs tracking-widest uppercase text-center">{card.description}</span>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}

                            <motion.div
                                animate={{ opacity: [0.03, 0.08, 0.03] }}
                                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px]"
                            />

                            <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                                {cards.map((card, index) => (
                                    <button
                                        key={card.id}
                                        onClick={() => setActiveIndex(index)}
                                        aria-label={`Show ${card.title}`}
                                        className={`h-1.5 rounded-full border border-zinc-900/10 dark:border-white/15 backdrop-blur-md overflow-hidden cursor-pointer transition-all duration-300 ${index === activeIndex ? "w-12 bg-zinc-900/10 dark:bg-white/10" : "w-6 bg-zinc-900/10 dark:bg-white/10 hover:bg-zinc-900/20 dark:hover:bg-white/20"}`}
                                    >
                                        {index === activeIndex && (
                                            <motion.div
                                                key={activeIndex}
                                                initial={{ width: "0%" }}
                                                animate={{ width: "100%" }}
                                                transition={{ duration: ROTATE_MS / 1000, ease: "linear" }}
                                                className="h-full rounded-full bg-zinc-900/60 dark:bg-white/80"
                                            />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </div>

            {/* Normal version — mobile, and desktop when reduced motion is on.
                Same content, time-based entrance, no pin. */}
            <section className={`relative min-h-screen w-full flex items-center justify-center py-32 px-6 md:px-12 overflow-hidden bg-transparent ${hidePinned ? "" : "lg:hidden"}`}>

                <div className="max-w-[1400px] w-full grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-8 items-center z-10">

                    {/* Left Column: Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-8"
                    >
                        <div className="space-y-4">
                            <motion.span
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2, duration: 0.8 }}
                                className="inline-block px-4 py-1.5 rounded-full text-xs font-mono font-medium tracking-[0.2em] text-purple-600 dark:text-purple-300 bg-purple-500/5 dark:bg-purple-500/10 border border-purple-500/10 dark:border-purple-500/20 backdrop-blur-sm"
                            >
                                MORE ABOUT ME
                            </motion.span>
                            <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-medium text-zinc-900 dark:text-white leading-[1.05] tracking-tight">
                                I'm Naveen,<br />
                                an AI<br />
                                <span className="neon-sign relative mt-2 inline-block whitespace-nowrap align-top text-[1.75rem] leading-[1.2] sm:text-5xl lg:text-[3.4rem]">
                                    <span aria-hidden="true" className="neon-halo">Forward Deployed Engineer</span>
                                    <span aria-hidden="true" className="neon-halo-wide">Forward Deployed Engineer</span>
                                    <span className="neon-tube relative italic">Forward Deployed Engineer</span>
                                </span>
                            </h1>
                        </div>

                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4, duration: 1 }}
                            className="space-y-6"
                        >
                            <p className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 font-light leading-relaxed max-w-xl">
                                I'm <span className="text-zinc-900 dark:text-zinc-200 font-normal">Naveen Saragadam</span>, a Senior AI Forward Deployed Engineer with <span className="text-zinc-900 dark:text-zinc-200 font-normal">14+ years of experience</span> designing, architecting, developing and deploying enterprise-scale AI, Generative AI and data platform solutions — currently at <span className="text-zinc-900 dark:text-zinc-200 font-normal">Palantir</span>.
                            </p>

                            <p className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 font-light leading-relaxed max-w-xl">
                                I build enterprise Generative AI applications, RAG architectures and agentic AI workflows with <span className="text-zinc-900 dark:text-zinc-200 font-normal">Python, LangChain, LangGraph, MCP, FastAPI and vector search</span>, and enterprise data platforms with <span className="text-zinc-900 dark:text-zinc-200 font-normal">PySpark, Spark, Databricks and Kafka</span>.
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                            className="flex flex-wrap items-center gap-x-6 gap-y-5 pt-6"
                        >
                            <Link href="https://github.com/Naveenksaragadam" target="_blank" className="p-3 rounded-full bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-200 dark:border-white/5 hover:border-zinc-300 dark:hover:border-white/20 transition-all duration-300 group">
                                <Github size={22} className="text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors" strokeWidth={1.5} />
                            </Link>
                            <Link href="https://linkedin.com/in/naveens0519" target="_blank" className="p-3 rounded-full bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-200 dark:border-white/5 hover:border-zinc-300 dark:hover:border-white/20 transition-all duration-300 group">
                                <Linkedin size={22} className="text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors" strokeWidth={1.5} />
                            </Link>
                            <button
                                onClick={() => setIsContactModalOpen(true)}
                                className="p-3 rounded-full bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-200 dark:border-white/5 hover:border-zinc-300 dark:hover:border-white/20 transition-all duration-300 group"
                            >
                                <Mail size={22} className="text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors" strokeWidth={1.5} />
                            </button>
                            <ResumeDownloadButton />
                        </motion.div>
                    </motion.div>

                    {/* Right Column: Dynamic 3D Carousel */}
                    <div className="relative h-[450px] w-full flex items-center justify-center perspective-[1200px] overflow-visible">
                        {cards.map((card, index) => (
                            <motion.div
                                key={card.id}
                                animate={getCardVariant(index)}
                                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                                className="absolute top-0 w-[240px] h-[320px] md:w-[260px] md:h-[360px] bg-white dark:bg-zinc-900 rounded-[24px] overflow-hidden border border-zinc-200 dark:border-white/10 shadow-2xl origin-center transform-style-3d cursor-pointer"
                                onClick={() => setActiveIndex(index)}
                            >
                                <div className="relative w-full h-full">
                                    <Image src={card.image} alt="" fill className="object-cover" sizes="260px" />
                                    <div className="absolute inset-0 flex flex-col items-center justify-end pb-8 p-6 bg-gradient-to-t from-black/90 via-black/20 to-transparent">
                                        <span className="text-white/90 font-serif text-3xl italic tracking-wide mb-2">{card.title}</span>
                                        <span className="text-white/50 font-mono text-xs tracking-widest uppercase text-center">{card.description}</span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}

                        <motion.div
                            animate={{ opacity: [0.03, 0.08, 0.03] }}
                            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px]"
                        />

                        {/* Glass rotation indicators — compact segmented pills:
                            the active one stretches to show the rotation fill,
                            the others stay as short dashes, so the whole row
                            stays small instead of a long track. */}
                        <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                            {cards.map((card, index) => (
                                <button
                                    key={card.id}
                                    onClick={() => setActiveIndex(index)}
                                    aria-label={`Show ${card.title}`}
                                    className={`h-1.5 rounded-full border border-zinc-900/10 dark:border-white/15 backdrop-blur-md overflow-hidden cursor-pointer transition-all duration-300 ${index === activeIndex ? "w-12 bg-zinc-900/10 dark:bg-white/10" : "w-6 bg-zinc-900/10 dark:bg-white/10 hover:bg-zinc-900/20 dark:hover:bg-white/20"}`}
                                >
                                    {index === activeIndex && (
                                        <motion.div
                                            key={activeIndex}
                                            initial={{ width: "0%" }}
                                            animate={{ width: "100%" }}
                                            transition={{ duration: ROTATE_MS / 1000, ease: "linear" }}
                                            className="h-full rounded-full bg-zinc-900/60 dark:bg-white/80"
                                        />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}
