'use client'

import { motion } from 'framer-motion'
import { Github, Linkedin, Mail, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import React, { useState } from 'react'
import ContactModal from './ContactModal'
import { useModal } from './Providers'
import { trackEvent } from '@/lib/analytics'

export default function Footer() {
    const currentYear = new Date().getFullYear()
    const { setIsContactModalOpen } = useModal()

    return (
        <footer className="relative z-10 w-full bg-zinc-50 dark:bg-[#050505] overflow-hidden transition-colors duration-300">
            {/* Luminous Separator (Custom Line) */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-zinc-200 dark:via-white/20 to-transparent" />
            <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-transparent via-zinc-300/30 dark:via-white/10 to-transparent blur-[1px]" />
            {/* Grainy Noise Overlay */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
            }}></div>

            {/* Ambient Background Glows */}
            <div className="absolute top-[-10%] left-[-20%] w-[80vw] h-[80vw] bg-blue-500/10 dark:bg-blue-600/15 rounded-full blur-[150px] pointer-events-none mix-blend-multiply dark:mix-blend-screen opacity-50" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-purple-500/10 dark:bg-purple-600/10 rounded-full blur-[150px] pointer-events-none mix-blend-multiply dark:mix-blend-screen opacity-40" />

            {/* CTA Band — purple */}
            <div className="relative w-full bg-gradient-to-br from-violet-700 via-purple-700 to-fuchsia-700">
                <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-12 pt-32 pb-24">

                {/* CTA Section */}
                <div className="flex flex-col items-center text-center space-y-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="relative"
                    >
                        {/* Logo/Icon placeholder */}
                        <Link
                            href="/"
                            className="w-24 h-24 mx-auto mb-6 bg-white rounded-full flex items-center justify-center border border-white/20 shadow-[0_0_60px_-12px_rgba(255,255,255,0.5)] p-4 hover:scale-110 transition-all duration-700 relative group"
                        >
                            {/* Atmospheric Bloom (Background Glow) */}
                            <motion.div
                                animate={{
                                    scale: [1, 1.2, 1],
                                    opacity: [0.3, 0.5, 0.3],
                                }}
                                transition={{
                                    duration: 4,
                                    repeat: Infinity,
                                    ease: "easeInOut"
                                }}
                                className="absolute inset-4 rounded-full bg-gradient-to-r from-blue-500/30 via-purple-500/30 to-pink-500/30 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                            />

                            <div className="relative w-full h-full transition-all duration-700 group-hover:drop-shadow-[0_0_20px_rgba(168,85,247,0.4)]">
                                {/* Base Gradient Logo */}
                                <motion.div
                                    animate={{
                                        backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                                    }}
                                    transition={{
                                        duration: 8,
                                        repeat: Infinity,
                                        ease: "linear"
                                    }}
                                    className="absolute inset-0 bg-gradient-to-r from-[#38bdf8] via-[#a855f7] to-[#fb7185] bg-[length:200%_200%]"
                                    style={{
                                        maskImage: 'url(/logo.png)',
                                        WebkitMaskImage: 'url(/logo.png)',
                                        maskSize: 'contain',
                                        WebkitMaskSize: 'contain',
                                        maskRepeat: 'no-repeat',
                                        WebkitMaskRepeat: 'no-repeat',
                                        maskPosition: 'center',
                                        WebkitMaskPosition: 'center'
                                    }}
                                />
                                {/* Luminous Highlight Overlay */}
                                <div
                                    className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                                    style={{
                                        maskImage: 'url(/logo.png)',
                                        WebkitMaskImage: 'url(/logo.png)',
                                        maskSize: 'contain',
                                        WebkitMaskSize: 'contain',
                                        maskRepeat: 'no-repeat',
                                        WebkitMaskRepeat: 'no-repeat',
                                        maskPosition: 'center',
                                        WebkitMaskPosition: 'center'
                                    }}
                                />
                            </div>
                        </Link>
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="text-5xl md:text-8xl lg:text-9xl font-black tracking-tighter text-white max-w-6xl mx-auto leading-[0.9]"
                    >
                        FROM STRATEGY TO <span className="text-white/60">EXECUTION</span><br />
                         LET'S BUILD IT <span className="bg-clip-text text-transparent bg-gradient-to-r from-sky-300 via-white to-pink-300">TOGETHER!</span>
                    </motion.h2>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="pt-10"
                    >
                        <button
                            onClick={() => setIsContactModalOpen(true)}
                            className="group relative inline-flex items-center gap-4 px-10 py-5 bg-white hover:bg-zinc-100 border border-white rounded-full transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(255,255,255,0.5)]"
                        >
                            <span className="text-xl font-medium text-zinc-900 tracking-tight">Get In Touch</span>
                            <div className="relative overflow-hidden w-8 h-8 rounded-full bg-zinc-900 flex items-center justify-center transition-transform duration-300 group-hover:rotate-45">
                                <ArrowRight size={18} className="text-white" />
                            </div>
                        </button>
                    </motion.div>

                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        className="text-white/80 text-lg md:text-xl max-w-lg mx-auto mt-16 font-medium"
                    >
                        I'm available for Senior AI, Generative AI & Data Engineering roles.
                        <br />
                        <span className="text-sm text-white/60 block mt-3 font-normal">+1 (480) 869-6966</span>
                    </motion.p>
                </div>
                </div>
            </div>

            {/* Solid section */}
            <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-12 pt-20 pb-12">

                {/* Divider */}
                <div className="w-full h-px bg-gradient-to-r from-transparent via-zinc-300 dark:via-white/10 to-transparent mb-20" />

                {/* Navigation Section */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-16 md:gap-8 mb-24">

                    {/* Brand Column */}
                    <div className="md:col-span-4 space-y-8">
                        <Link href="/" className="inline-block" aria-label="Home">
                            <Image src="/logo.png" alt="Naveen Saragadam" width={40} height={40} className="object-contain invert dark:invert-0" />
                        </Link>
                        <p className="text-zinc-600 dark:text-zinc-500 max-w-xs leading-relaxed">
                            Senior AI Forward Deployed Engineer with 14+ years across AI, Generative AI, Agentic AI and data platform engineering.
                        </p>
                        <div className="flex items-center gap-3 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full w-fit">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            <span className="text-emerald-600 dark:text-emerald-500 text-sm font-medium tracking-wide">Available for work</span>
                        </div>
                    </div>

                    {/* Links Grid */}
                    <div className="md:col-span-8 grid grid-cols-2 md:grid-cols-3 gap-12 md:gap-8">
                        {/* Column 1 */}
                        <div className="space-y-8">
                            <h3 className="text-xs font-bold text-zinc-400 dark:text-white/40 uppercase tracking-[0.2em]">General</h3>
                            <ul className="space-y-5">
                                <li><Link href="/" className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300" suppressHydrationWarning>Home</Link></li>
                                <li><Link href="/journey" className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300" suppressHydrationWarning>Journey</Link></li>
                                <li><Link href="/work" className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300" suppressHydrationWarning>Work</Link></li>
                                <li><a href="/resume.pdf" onClick={() => trackEvent('resume_download')} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300" suppressHydrationWarning>Resume (PDF)</a></li>
                            </ul>
                        </div>

                        {/* Column 2 */}
                        <div className="space-y-8">
                            <h3 className="text-xs font-bold text-zinc-400 dark:text-white/40 uppercase tracking-[0.2em]">Specifics</h3>
                            <ul className="space-y-5">
                                <li><Link href="/guestbook" className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300" suppressHydrationWarning>Guest Book</Link></li>
                                <li><Link href="/blog" className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300" suppressHydrationWarning>Blog</Link></li>
                                <li><Link href="#" className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300" suppressHydrationWarning>Bucket List</Link></li>
                                <li><Link href="/uses" className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300" suppressHydrationWarning>Uses</Link></li>
                                <li><Link href="/attributions" className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300" suppressHydrationWarning>Attribution</Link></li>
                            </ul>
                        </div>

                        {/* Column 3 */}
                        <div className="space-y-8">
                            <h3 className="text-xs font-bold text-zinc-400 dark:text-white/40 uppercase tracking-[0.2em]">More</h3>
                            <ul className="space-y-5">
                                <li><a href="mailto:naveens0519@gmail.com" className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300" suppressHydrationWarning>Book a call</a></li>
                                <li><Link href="/links" className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300" suppressHydrationWarning>Links</Link></li>
                                <li><Link href="/rss" className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300" suppressHydrationWarning>RSS</Link></li>
                                <li><Link href="/privacy" className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300" suppressHydrationWarning>Privacy</Link></li>
                                <li><Link href="/cookies" className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300" suppressHydrationWarning>Cookie Policy</Link></li>
                                <li><Link href="/terms" className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300" suppressHydrationWarning>Terms</Link></li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-10 border-t border-zinc-200 dark:border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-zinc-500 dark:text-zinc-600 text-sm font-medium">© {currentYear} Naveen Saragadam. All rights reserved.</p>

                    <div className="flex gap-8">
                        <Link href="https://github.com/Naveenksaragadam" target="_blank" onClick={() => trackEvent('external_link', { to: 'github' })} className="text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 transform hover:scale-110" aria-label="GitHub Profile">
                            <Github size={20} />
                        </Link>
                        <Link href="https://linkedin.com/in/naveens0519" target="_blank" onClick={() => trackEvent('external_link', { to: 'linkedin' })} className="text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 transform hover:scale-110" aria-label="LinkedIn Profile">
                            <Linkedin size={20} />
                        </Link>
                        <Link href="mailto:naveens0519@gmail.com" className="text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 transform hover:scale-110" aria-label="Email Me">
                            <Mail size={20} />
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    )
}
