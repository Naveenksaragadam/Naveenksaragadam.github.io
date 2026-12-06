'use client'

import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Github, Linkedin, Calendar, MessageSquare, ArrowLeft, Send, Check } from 'lucide-react'
import Link from 'next/link'
import InterviewScheduler from '../components/InterviewScheduler'
import TurnstileWidget from '../components/TurnstileWidget'
import { trackEvent } from '@/lib/analytics'

// Email Me opens the visitor's own email in their browser.
const GMAIL_COMPOSE_URL = "https://mail.google.com/mail/?view=cm&fs=1&to=naveens0519@gmail.com"

export default function BookPage() {
    const [activeTab, setActiveTab] = useState<'book' | 'message'>('book')

    // Send Message form state. Send goes straight from the site via
    // POST /api/contact (Resend API), the same backend as the Get in Touch
    // modal. If that fails or is not configured, it falls back to opening
    // Gmail compose in a new tab with the message pre-filled, then shows a
    // follow-up confirmation either way.
    const [sent, setSent] = useState(false)
    const [sentVia, setSentVia] = useState<"direct" | "gmail">("direct")
    const [sending, setSending] = useState(false)
    const [message, setMessage] = useState("")
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [phone, setPhone] = useState("")
    // Honeypot: a hidden "website" field real visitors never see or fill.
    // Bots that auto-fill every field trip it; the server rejects those.
    const [website, setWebsite] = useState("")
    // Turnstile: the widget's single-use token. Required only when the
    // site key is configured; the widget is invisible otherwise. The
    // token is cleared and the widget remounted (turnstileKey) after
    // each send so a fresh token is issued for the next message.
    const [turnstileToken, setTurnstileToken] = useState("")
    const [turnstileKey, setTurnstileKey] = useState(0)
    const [turnstileError, setTurnstileError] = useState<string | null>(null)
    const turnstileConfigured = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)
    const [messageError, setMessageError] = useState<string | null>(null)
    const [nameError, setNameError] = useState<string | null>(null)
    const [emailError, setEmailError] = useState<string | null>(null)
    const [phoneError, setPhoneError] = useState<string | null>(null)
    const messageInputRef = useRef<HTMLTextAreaElement>(null)
    const nameInputRef = useRef<HTMLInputElement>(null)
    const emailInputRef = useRef<HTMLInputElement>(null)
    const phoneInputRef = useRef<HTMLInputElement>(null)

    const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
    const isValidPhone = (v: string) => (v.replace(/\D/g, "").length >= 7)

    const openGmailFallback = () => {
        const subject = `Portfolio message${name.trim() ? ` from ${name.trim()}` : ""}`
        const lines = [message.trim()]
        if (name.trim()) lines.push(`— ${name.trim()}`)
        if (email.trim()) lines.push(email.trim())
        if (phone.trim()) lines.push(`Phone: ${phone.trim()}`)
        const url = `${GMAIL_COMPOSE_URL}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`
        const a = document.createElement("a")
        a.href = url
        a.target = "_blank"
        a.rel = "noopener noreferrer"
        document.body.appendChild(a)
        a.click()
        a.remove()
    }

    const handleSend = async () => {
        if (sending) return
        const trimmed = message.trim()
        if (!trimmed) {
            setMessageError("Write a message first.")
            messageInputRef.current?.focus()
            return
        }
        if (!name.trim()) {
            setNameError("Please enter your name.")
            nameInputRef.current?.focus()
            return
        }
        if (!email.trim()) {
            setEmailError("Please enter your email.")
            emailInputRef.current?.focus()
            return
        }
        if (!isValidEmail(email.trim())) {
            setEmailError("That email address looks invalid.")
            emailInputRef.current?.focus()
            return
        }
        if (phone.trim() && !isValidPhone(phone.trim())) {
            setPhoneError("That phone number looks incomplete.")
            phoneInputRef.current?.focus()
            return
        }
        if (turnstileConfigured && !turnstileToken) {
            setTurnstileError("Please wait for the verification to finish, then try again.")
            return
        }
        setMessageError(null)
        setNameError(null)
        setEmailError(null)
        setPhoneError(null)
        setTurnstileError(null)
        setSending(true)
        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: name.trim(), email: email.trim(), phone: phone.trim(), message: trimmed, website: website.trim(), turnstileToken }),
            })
            if (res.ok) {
                setSentVia("direct")
            } else {
                openGmailFallback()
                setSentVia("gmail")
            }
        } catch {
            openGmailFallback()
            setSentVia("gmail")
        } finally {
            setSending(false)
            setSent(true)
            setTurnstileToken("")
            setTurnstileKey((k) => k + 1)
        }
    }

    const resetForm = () => {
        setSent(false)
        setMessage("")
        setName("")
        setEmail("")
        setPhone("")
        setWebsite("")
        setTurnstileToken("")
        setTurnstileKey((k) => k + 1)
        setTurnstileError(null)
        setMessageError(null)
        setNameError(null)
        setEmailError(null)
        setPhoneError(null)
    }

    const switchTab = (tab: 'book' | 'message') => {
        setActiveTab(tab)
        trackEvent(tab === 'book' ? 'booking_open' : 'message_view')
    }

    // Landing from the footer "Book a call" link (/book#booking) should put
    // the booking section in view. A plain /book visit (no hash) stays at
    // the top exactly as today. Also handles a hash change while already
    // on /book.
    //
    // This is a bounded retry loop, not the one-shot scroll it replaces.
    // Why one shot failed: Next.js <Link> maintains scroll position
    // across soft navigations, so arriving from the home footer carries a
    // huge scrollY that the browser clamps to /book's footer, and the
    // router's own hash scroll is a one-shot layout-effect handler that
    // consumes its intent and never retries. A single smooth scroll is
    // also cancelled by any later scroll or by the page growing while the
    // scheduler loads its Calendly data. The loop re-checks the actual
    // viewport position every frame and re-scrolls until #booking is at
    // the top of the viewport (or the 1.5s window ends), so late router
    // scrolls and layout shifts cannot leave the page at the footer.
    // A wheel or touch scroll from the visitor cancels the loop so it
    // never fights someone who grabs the page. Reduced motion gets an
    // instant scroll, no animation.
    useEffect(() => {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        let raf = 0
        let cancelled = false
        const cancel = () => {
            cancelled = true
            cancelAnimationFrame(raf)
        }
        // #booking has scroll-mt-28, so "landed" means its top edge sits
        // one scroll-margin below the viewport top, not at y=0.
        const isSettled = () => {
            const el = document.getElementById('booking')
            if (!el) return false
            const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0
            return Math.abs(el.getBoundingClientRect().top - margin) <= 2
        }
        const scrollOnce = () => {
            if (window.location.hash !== '#booking') return
            document.getElementById('booking')?.scrollIntoView({
                behavior: reducedMotion ? 'auto' : 'smooth',
                block: 'start',
            })
        }
        const startLoop = () => {
            cancelled = false
            cancelAnimationFrame(raf)
            const deadline = performance.now() + 1500
            const tick = () => {
                if (cancelled) return
                if (window.location.hash !== '#booking') return
                if (isSettled()) return
                scrollOnce()
                if (performance.now() < deadline) {
                    raf = requestAnimationFrame(tick)
                }
            }
            raf = requestAnimationFrame(tick)
        }
        startLoop()
        window.addEventListener('hashchange', startLoop)
        window.addEventListener('wheel', cancel, { passive: true })
        window.addEventListener('touchmove', cancel, { passive: true })
        return () => {
            cancel()
            window.removeEventListener('hashchange', startLoop)
            window.removeEventListener('wheel', cancel)
            window.removeEventListener('touchmove', cancel)
        }
    }, [])

    return (
        <main id="main-content" className="min-h-screen selection:bg-zinc-900/20 dark:selection:bg-white/20">
            <h1 className="sr-only">Book a Call</h1>

            <div className="relative pt-32 pb-24 px-6">
                <div className="max-w-6xl mx-auto">
                    {/* Back Link */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="mb-8"
                    >
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors group"
                        >
                            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                            <span className="text-sm font-medium tracking-wide">Back to Home</span>
                        </Link>
                    </motion.div>

                    {/* Header Controls */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="flex justify-center mb-12"
                    >
                        <div className="inline-flex p-1 bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/5 rounded-lg backdrop-blur-sm shadow-sm dark:shadow-none">
                            <button
                                onClick={() => switchTab('book')}
                                className={`px-6 py-2 rounded-md text-sm font-medium transition-all duration-300 flex items-center gap-2 ${activeTab === 'book'
                                    ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-sm ring-1 ring-zinc-900/10 dark:ring-white/5'
                                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
                                    }`}
                            >
                                <Calendar size={14} />
                                Book a Call
                            </button>
                            <button
                                onClick={() => switchTab('message')}
                                className={`px-6 py-2 rounded-md text-sm font-medium transition-all duration-300 flex items-center gap-2 ${activeTab === 'message'
                                    ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-sm ring-1 ring-zinc-900/10 dark:ring-white/5'
                                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
                                    }`}
                            >
                                <MessageSquare size={14} />
                                Send Message
                            </button>
                        </div>
                    </motion.div>

                    {/* Content Area */}
                    <motion.div
                        id="booking"
                        key={activeTab}
                        initial={{ opacity: 0, scale: 0.98, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="scroll-mt-28"
                    >
                        {activeTab === 'book' ? (
                            <InterviewScheduler />
                        ) : (
                            <div className="max-w-2xl mx-auto bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/5 rounded-3xl p-8 backdrop-blur-xl shadow-sm dark:shadow-none">
                                {!sent ? (
                                    <div className="space-y-6">
                                        <div className="text-center space-y-2">
                                            <h3 className="text-2xl font-semibold text-zinc-900 dark:text-white">Send a Message</h3>
                                            <p className="text-zinc-500 dark:text-zinc-400 text-sm">Got a project in mind? Let&apos;s talk.</p>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <label htmlFor="book-message" className="text-xs font-medium text-zinc-500 uppercase tracking-wider ml-1">Your Message</label>
                                                <textarea
                                                    id="book-message"
                                                    ref={messageInputRef}
                                                    rows={4}
                                                    value={message}
                                                    onChange={(e) => { setMessage(e.target.value); if (messageError) setMessageError(null) }}
                                                    onKeyDown={(e) => {
                                                        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                                                            e.preventDefault()
                                                            handleSend()
                                                        }
                                                    }}
                                                    placeholder="Tell me about your vision..."
                                                    aria-invalid={messageError ? true : undefined}
                                                    aria-describedby={messageError ? "book-message-error" : undefined}
                                                    className="w-full p-3 bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/10 rounded-xl focus:ring-1 focus:ring-zinc-900/20 dark:focus:ring-white/20 focus:border-zinc-400 dark:focus:border-white/20 outline-none transition-all text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600 resize-none"
                                                />
                                                {messageError && (
                                                    <p id="book-message-error" role="alert" className="text-sm text-red-600 dark:text-red-400">{messageError}</p>
                                                )}
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <label htmlFor="book-name" className="text-xs font-medium text-zinc-500 uppercase tracking-wider ml-1">Name <span className="text-red-500 dark:text-red-400 normal-case tracking-normal" aria-hidden="true">*</span></label>
                                                    <input
                                                        id="book-name"
                                                        ref={nameInputRef}
                                                        type="text"
                                                        value={name}
                                                        onChange={(e) => { setName(e.target.value); if (nameError) setNameError(null) }}
                                                        placeholder="Your name"
                                                        autoComplete="name"
                                                        aria-required="true"
                                                        aria-invalid={nameError ? true : undefined}
                                                        aria-describedby={nameError ? "book-name-error" : undefined}
                                                        className="w-full p-3 bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/10 rounded-xl focus:ring-1 focus:ring-zinc-900/20 dark:focus:ring-white/20 focus:border-zinc-400 dark:focus:border-white/20 outline-none transition-all text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                                                    />
                                                    {nameError && (
                                                        <p id="book-name-error" role="alert" className="text-sm text-red-600 dark:text-red-400">{nameError}</p>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <label htmlFor="book-email" className="text-xs font-medium text-zinc-500 uppercase tracking-wider ml-1">Email <span className="text-red-500 dark:text-red-400 normal-case tracking-normal" aria-hidden="true">*</span></label>
                                                    <input
                                                        id="book-email"
                                                        ref={emailInputRef}
                                                        type="email"
                                                        value={email}
                                                        onChange={(e) => { setEmail(e.target.value); if (emailError) setEmailError(null) }}
                                                        onBlur={() => {
                                                            if (email.trim() && !isValidEmail(email.trim())) {
                                                                setEmailError("That email address looks invalid.")
                                                            }
                                                        }}
                                                        placeholder="hi@example.com"
                                                        autoComplete="email"
                                                        spellCheck={false}
                                                        aria-required="true"
                                                        aria-invalid={emailError ? true : undefined}
                                                        aria-describedby={emailError ? "book-email-error" : undefined}
                                                        className="w-full p-3 bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/10 rounded-xl focus:ring-1 focus:ring-zinc-900/20 dark:focus:ring-white/20 focus:border-zinc-400 dark:focus:border-white/20 outline-none transition-all text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                                                    />
                                                    {emailError && (
                                                        <p id="book-email-error" role="alert" className="text-sm text-red-600 dark:text-red-400">{emailError}</p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label htmlFor="book-phone" className="text-xs font-medium text-zinc-500 uppercase tracking-wider ml-1">Phone <span className="font-normal normal-case tracking-normal text-zinc-600">(optional)</span></label>
                                                <input
                                                    id="book-phone"
                                                    ref={phoneInputRef}
                                                    type="tel"
                                                    value={phone}
                                                    onChange={(e) => { setPhone(e.target.value); if (phoneError) setPhoneError(null) }}
                                                    onBlur={() => {
                                                        if (phone.trim() && !isValidPhone(phone.trim())) {
                                                            setPhoneError("That phone number looks incomplete.")
                                                        }
                                                    }}
                                                    placeholder="+1 480 555 1234"
                                                    autoComplete="tel"
                                                    inputMode="tel"
                                                    aria-invalid={phoneError ? true : undefined}
                                                    aria-describedby={phoneError ? "book-phone-error" : undefined}
                                                    className="w-full p-3 bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/10 rounded-xl focus:ring-1 focus:ring-zinc-900/20 dark:focus:ring-white/20 focus:border-zinc-400 dark:focus:border-white/20 outline-none transition-all text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                                                />
                                                {phoneError && (
                                                    <p id="book-phone-error" role="alert" className="text-sm text-red-600 dark:text-red-400">{phoneError}</p>
                                                )}
                                            </div>
                                            <TurnstileWidget
                                                resetKey={turnstileKey}
                                                onToken={(token) => { setTurnstileToken(token); setTurnstileError(null) }}
                                                onExpire={() => setTurnstileToken("")}
                                                onError={() => setTurnstileToken("")}
                                            />
                                            {turnstileError && (
                                                <p role="alert" className="text-sm text-red-600 dark:text-red-400 text-center">{turnstileError}</p>
                                            )}
                                            <button
                                                type="button"
                                                onClick={handleSend}
                                                disabled={sending}
                                                className="w-full py-3 bg-zinc-900 dark:bg-white text-white dark:text-black font-semibold rounded-xl hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                                            >
                                                <Send size={16} />
                                                {sending ? "Sending…" : "Send Message"}
                                            </button>
                                            {/* Honeypot: hidden from real visitors; bots fill it. */}
                                            <div aria-hidden="true" className="absolute left-[-9999px] top-0 h-0 w-0 overflow-hidden opacity-0">
                                                <label htmlFor="book-website">Website</label>
                                                <input
                                                    id="book-website"
                                                    type="text"
                                                    value={website}
                                                    onChange={(e) => setWebsite(e.target.value)}
                                                    autoComplete="off"
                                                    tabIndex={-1}
                                                />
                                            </div>
                                            <p className="text-center text-xs text-zinc-500 dark:text-zinc-600">Sends straight from here, no email app needed.</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-4 text-center py-4">
                                        <div className="mx-auto w-11 h-11 rounded-full bg-green-500/10 flex items-center justify-center">
                                            <Check size={20} className="text-green-400" />
                                        </div>
                                        <h3 className="text-xl font-semibold text-zinc-900 dark:text-white">Message sent</h3>
                                        <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                                            {sentVia === "direct"
                                                ? "Thanks, your message is on its way to me. I'll get back to you soon."
                                                : "Gmail should have opened in a new tab with your message ready to send. Just hit Send there and I'll get back to you soon."}
                                        </p>
                                        {sentVia === "gmail" && (
                                            <p className="text-xs text-zinc-500 dark:text-zinc-600">
                                                If Gmail didn&apos;t open, email me directly at naveens0519@gmail.com.
                                            </p>
                                        )}
                                        <button
                                            type="button"
                                            onClick={resetForm}
                                            className="mt-2 px-6 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-black text-sm font-semibold rounded-xl hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
                                        >
                                            Write another
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>
        </main>
    )
}
