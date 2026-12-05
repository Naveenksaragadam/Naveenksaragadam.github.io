'use client'

import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Calendar, MessageSquare, Github, Linkedin, X, Check, Send } from 'lucide-react'
import Link from 'next/link'
import TurnstileWidget from './TurnstileWidget'

interface ContactModalProps {
    isOpen: boolean
    onClose: () => void
}

// Email Me opens Gmail in the browser with Naveen's address in To.
const GMAIL_COMPOSE_URL = "https://mail.google.com/mail/?view=cm&fs=1&to=naveens0519@gmail.com"

export default function ContactModal({ isOpen, onClose }: ContactModalProps) {
    const dialogRef = useRef<HTMLDivElement>(null)
    const closeButtonRef = useRef<HTMLButtonElement>(null)
    const previouslyFocusedRef = useRef<Element | null>(null)
    const messageInputRef = useRef<HTMLTextAreaElement>(null)
    const nameInputRef = useRef<HTMLInputElement>(null)
    const emailInputRef = useRef<HTMLInputElement>(null)
    const phoneInputRef = useRef<HTMLInputElement>(null)

    // Message composer state. Send goes straight from the site via
    // POST /api/contact (Resend API). If that fails or is not configured,
    // it falls back to opening Gmail compose in a new tab with the message
    // pre-filled (a real link click, so no app-open prompt and no popup
    // blocker), then shows a follow-up confirmation either way.
    const [composerOpen, setComposerOpen] = useState(false)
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

    // Fresh composer every time the modal opens.
    useEffect(() => {
        if (!isOpen) {
            setComposerOpen(false)
            setSent(false)
            setSentVia("direct")
            setSending(false)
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
    }, [isOpen])

    // Focus the message field when the composer opens.
    useEffect(() => {
        if (composerOpen && !sent) {
            messageInputRef.current?.focus()
        }
    }, [composerOpen, sent])

    // Accessible dialog behaviour: Escape closes, focus moves into the
    // dialog on open and back to the opener on close, Tab stays inside.
    useEffect(() => {
        if (!isOpen) return
        previouslyFocusedRef.current = document.activeElement
        closeButtonRef.current?.focus()

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.preventDefault()
                onClose()
                return
            }
            if (e.key !== 'Tab' || !dialogRef.current) return
            const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
                'a[href], button:not([disabled]), input:not([tabindex="-1"]), textarea, select, [tabindex]:not([tabindex="-1"])'
            )
            if (focusable.length === 0) return
            const first = focusable[0]
            const last = focusable[focusable.length - 1]
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault()
                last.focus()
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault()
                first.focus()
            }
        }

        document.addEventListener('keydown', onKeyDown)
        return () => {
            document.removeEventListener('keydown', onKeyDown)
            const prev = previouslyFocusedRef.current as HTMLElement | null
            prev?.focus?.()
        }
    }, [isOpen, onClose])

    const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
    const isValidPhone = (v: string) => (v.replace(/\D/g, "").length >= 7)

    const openGmailFallback = () => {
        const subject = `Portfolio message${name.trim() ? ` from ${name.trim()}` : ""}`
        const lines = [message.trim()]
        if (name.trim()) lines.push(`— ${name.trim()}`)
        if (email.trim()) lines.push(email.trim())
        if (phone.trim()) lines.push(`Phone: ${phone.trim()}`)
        const url = `${GMAIL_COMPOSE_URL}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`
        // A real link click (not window.open) so it opens a new tab without
        // an app-open prompt or a popup-blocker fight.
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

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md"
                    />

                    {/* Modal Container */}
                    <div className="fixed inset-0 z-[101] flex items-end justify-center p-4 pointer-events-none">
                        <motion.div
                            drag={composerOpen ? false : "y"}
                            dragConstraints={{ top: 0 }}
                            dragElastic={0.2}
                            onDragEnd={(_, info) => {
                                if (info.offset.y > 100) {
                                    onClose()
                                }
                            }}
                            initial={{ opacity: 0, y: "100%" }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: "100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="relative w-full max-w-lg bg-white/90 dark:bg-zinc-900/90 border border-zinc-200 dark:border-white/10 rounded-t-[40px] rounded-b-[24px] overflow-hidden pointer-events-auto backdrop-blur-3xl shadow-[0_-20px_50px_-12px_rgba(0,0,0,0.1)] dark:shadow-[0_-20px_50px_-12px_rgba(0,0,0,0.5)] mb-4 touch-none"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="contact-modal-title"
                            ref={dialogRef}
                        >
                            {/* Drag Handle (Visual) */}
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-zinc-300 dark:bg-white/20 rounded-full" />

                            {/* Header */}
                            <div className="p-8 pb-4 pt-10 flex items-center justify-between">
                                <h2 id="contact-modal-title" className="text-3xl font-serif italic text-zinc-900 dark:text-white/90">Get in touch</h2>
                                <button
                                    ref={closeButtonRef}
                                    onClick={onClose}
                                    aria-label="Close contact dialog"
                                    className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors text-zinc-400 dark:text-white/40 hover:text-zinc-900 dark:hover:text-white"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Main Content */}
                            <div className="p-8 pt-2 space-y-6 max-h-[calc(100vh-220px)] overflow-y-auto">
                                {/* Top Row Cards */}
                                <div className="grid grid-cols-2 gap-4">
                                    {/* Book a Call */}
                                    <Link
                                        href="/book"
                                        onClick={onClose}
                                        className="group p-6 bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-3xl hover:bg-zinc-100 dark:hover:bg-white/[0.08] hover:border-zinc-300 dark:hover:border-white/20 transition-all duration-300"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-white dark:bg-white/5 border border-zinc-100 dark:border-transparent flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-sm dark:shadow-none">
                                            <Calendar size={20} className="text-zinc-600 dark:text-white/60" />
                                        </div>
                                        <h3 className="text-zinc-900 dark:text-white font-medium mb-1">Book a Call</h3>
                                        <p className="text-zinc-500 dark:text-white/40 text-sm">Schedule a 30-min chat</p>
                                    </Link>

                                {/* Email */}
                                    <Link
                                        href="mailto:naveens0519@gmail.com"
                                        className="group p-6 bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-3xl hover:bg-zinc-100 dark:hover:bg-white/[0.08] hover:border-zinc-300 dark:hover:border-white/20 transition-all duration-300"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-white dark:bg-white/5 border border-zinc-100 dark:border-transparent flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-sm dark:shadow-none">
                                            <Mail size={20} className="text-zinc-600 dark:text-white/60" />
                                        </div>
                                        <h3 className="text-zinc-900 dark:text-white font-medium mb-1">Email Me</h3>
                                        <p className="text-zinc-500 dark:text-white/40 text-sm">naveens0519@gmail.com</p>
                                    </Link>
                                </div>

                                {/* Message Bar + composer */}
                                {!sent ? (
                                    <div>
                                        <button
                                            type="button"
                                            onClick={() => setComposerOpen((v) => !v)}
                                            aria-expanded={composerOpen}
                                            aria-controls="message-composer"
                                            className="group relative w-full flex items-center justify-between p-5 bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-2xl hover:bg-zinc-100 dark:hover:bg-white/[0.08] transition-all cursor-pointer text-left"
                                        >
                                            <span className="flex items-center gap-4">
                                                <span className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                                    <MessageSquare size={16} className="text-blue-500 dark:text-blue-400" />
                                                </span>
                                                <span className="text-zinc-600 dark:text-white/70 font-medium">Or write me a message here</span>
                                            </span>
                                            <span className="text-zinc-400 dark:text-white/30 text-xs">{composerOpen ? "Tap to close" : "Tap to open"}</span>
                                            <span className="absolute inset-0 rounded-2xl border-zinc-300 dark:border-white/5 border-dashed border pointer-events-none" />
                                        </button>

                                        <AnimatePresence initial={false}>
                                            {composerOpen && (
                                                <motion.div
                                                    id="message-composer"
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="pt-4 space-y-3">
                                                        <div>
                                                            <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-zinc-600 dark:text-white/60">Your message</label>
                                                            <textarea
                                                                id="contact-message"
                                                                ref={messageInputRef}
                                                                value={message}
                                                                onChange={(e) => { setMessage(e.target.value); if (messageError) setMessageError(null) }}
                                                                onKeyDown={(e) => {
                                                                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                                                                        e.preventDefault()
                                                                        handleSend()
                                                                    }
                                                                }}
                                                                rows={4}
                                                                placeholder="Hi Naveen, I came across your work and…"
                                                                aria-invalid={messageError ? true : undefined}
                                                                aria-describedby={messageError ? "contact-message-error" : undefined}
                                                                className="w-full resize-none rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3 text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-white/30 text-[15px] leading-relaxed outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
                                                            />
                                                            {messageError && (
                                                                <p id="contact-message-error" role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">{messageError}</p>
                                                            )}
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-3">
                                                            <div>
                                                                <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-zinc-600 dark:text-white/60">Name <span className="text-red-500" aria-hidden="true">*</span></label>
                                                                <input
                                                                    id="contact-name"
                                                                    ref={nameInputRef}
                                                                    type="text"
                                                                    value={name}
                                                                    onChange={(e) => { setName(e.target.value); if (nameError) setNameError(null) }}
                                                                    placeholder="Your name"
                                                                    autoComplete="name"
                                                                    aria-required="true"
                                                                    aria-invalid={nameError ? true : undefined}
                                                                    aria-describedby={nameError ? "contact-name-error" : undefined}
                                                                    className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-2.5 text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-white/30 text-sm outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
                                                                />
                                                                {nameError && (
                                                                    <p id="contact-name-error" role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">{nameError}</p>
                                                                )}
                                                            </div>
                                                            <div>
                                                                <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium text-zinc-600 dark:text-white/60">Email <span className="text-red-500" aria-hidden="true">*</span></label>
                                                                <input
                                                                    id="contact-email"
                                                                    ref={emailInputRef}
                                                                    type="email"
                                                                    value={email}
                                                                    onChange={(e) => { setEmail(e.target.value); if (emailError) setEmailError(null) }}
                                                                    onBlur={() => {
                                                                        if (email.trim() && !isValidEmail(email.trim())) {
                                                                            setEmailError("That email address looks invalid.")
                                                                        }
                                                                    }}
                                                                    placeholder="Your email"
                                                                    autoComplete="email"
                                                                    spellCheck={false}
                                                                    aria-required="true"
                                                                    aria-invalid={emailError ? true : undefined}
                                                                    aria-describedby={emailError ? "contact-email-error" : undefined}
                                                                    className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-2.5 text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-white/30 text-sm outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
                                                                />
                                                                {emailError && (
                                                                    <p id="contact-email-error" role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">{emailError}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-medium text-zinc-600 dark:text-white/60">Phone <span className="font-normal text-zinc-400 dark:text-white/40">(optional)</span></label>
                                                            <input
                                                                id="contact-phone"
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
                                                                aria-describedby={phoneError ? "contact-phone-error" : undefined}
                                                                className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-2.5 text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-white/30 text-sm outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
                                                            />
                                                            {phoneError && (
                                                                <p id="contact-phone-error" role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">{phoneError}</p>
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
                                                            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-zinc-900 dark:bg-white px-5 py-3 text-sm font-medium text-white dark:text-zinc-900 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90"
                                                        >
                                                            <Send size={16} />
                                                            {sending ? "Sending…" : "Send message"}
                                                        </button>
                                                        {/* Honeypot: hidden from real visitors; bots fill it. */}
                                                        <div aria-hidden="true" className="absolute left-[-9999px] top-0 h-0 w-0 overflow-hidden opacity-0">
                                                            <label htmlFor="contact-website">Website</label>
                                                            <input
                                                                id="contact-website"
                                                                type="text"
                                                                value={website}
                                                                onChange={(e) => setWebsite(e.target.value)}
                                                                autoComplete="off"
                                                                tabIndex={-1}
                                                            />
                                                        </div>
                                                        <p className="text-center text-xs text-zinc-400 dark:text-white/30">Sends straight from here — no email app needed.</p>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                ) : (
                                    /* Follow-up confirmation after Send */
                                    <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 p-6 text-center space-y-3">
                                        <div className="mx-auto w-11 h-11 rounded-full bg-green-500/10 flex items-center justify-center">
                                            <Check size={20} className="text-green-600 dark:text-green-400" />
                                        </div>
                                        <h3 className="text-zinc-900 dark:text-white font-medium">Message sent</h3>
                                        <p className="text-sm text-zinc-500 dark:text-white/50 leading-relaxed">
                                            {sentVia === "direct"
                                                ? "Thanks — your message is on its way to me. I'll get back to you soon."
                                                : "Gmail should have opened in a new tab with your message ready to send. Just hit Send there and I'll get back to you soon."}
                                        </p>
                                        {sentVia === "gmail" && (
                                            <p className="text-xs text-zinc-400 dark:text-white/30">
                                                If Gmail didn&apos;t open, email me directly at naveens0519@gmail.com.
                                            </p>
                                        )}
                                        <div className="flex gap-3 pt-1">
                                            <button
                                                type="button"
                                                onClick={() => { setSent(false); setMessage(""); setName(""); setEmail(""); setPhone(""); setWebsite(""); setTurnstileToken(""); setTurnstileKey((k) => k + 1); setTurnstileError(null); setMessageError(null); setNameError(null); setEmailError(null); setPhoneError(null); setComposerOpen(true) }}
                                                className="flex-1 rounded-xl border border-zinc-200 dark:border-white/10 px-4 py-2.5 text-sm text-zinc-600 dark:text-white/70 hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors"
                                            >
                                                Write another
                                            </button>
                                            <button
                                                type="button"
                                                onClick={onClose}
                                                className="flex-1 rounded-xl bg-zinc-900 dark:bg-white px-4 py-2.5 text-sm font-medium text-white dark:text-zinc-900 hover:opacity-90 transition-opacity"
                                            >
                                                Done
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Socials Footer */}
                                <div className="pt-4 text-center">
                                    <span className="text-[10px] font-bold text-zinc-400 dark:text-white/20 uppercase tracking-[0.3em] block mb-6">Connect on socials</span>
                                    <div className="flex justify-center gap-8 pb-4">
                                        <Link href="https://linkedin.com/in/naveens0519" target="_blank" aria-label="LinkedIn" className="text-zinc-400 hover:text-zinc-900 dark:text-white/40 dark:hover:text-white transition-all transform hover:scale-110">
                                            <Linkedin size={22} strokeWidth={1.5} />
                                        </Link>
                                        <Link href="https://github.com/Naveenksaragadam" target="_blank" aria-label="GitHub" className="text-zinc-400 hover:text-zinc-900 dark:text-white/40 dark:hover:text-white transition-all transform hover:scale-110">
                                            <Github size={22} strokeWidth={1.5} />
                                        </Link>
                                        <Link href="mailto:naveens0519@gmail.com" aria-label="Email" className="text-zinc-400 hover:text-zinc-900 dark:text-white/40 dark:hover:text-white transition-all transform hover:scale-110">
                                            <Mail size={22} strokeWidth={1.5} />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    )
}
