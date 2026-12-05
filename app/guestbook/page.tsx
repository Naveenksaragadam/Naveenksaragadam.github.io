'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Send, Trash2 } from 'lucide-react'
import TurnstileWidget from '../components/TurnstileWidget'
import { trackEvent } from '@/lib/analytics'

interface GuestbookEntry {
    id: string
    firstName: string
    lastName: string
    message: string
    createdAt: string
}

// Placeholder entries Naveen asked to keep for now (Dec 5). They are
// static, not stored, and have no delete button — remove this block
// once real entries fill the page. Real entries render above them.
const PLACEHOLDER_ENTRIES: { message: string; name: string; date: string }[] = [
    {
        message: 'Love the portfolio design! The bento grid is super clean.',
        name: 'Sarah M.',
        date: '2026-11-28',
    },
    {
        message: 'Just passing through. Amazing work on the animations!',
        name: 'Alex C.',
        date: '2026-11-12',
    },
]

const ADMIN_TOKEN_KEY = 'gb-admin-token'

function formatDate(iso: string): string {
    // Date-only strings (YYYY-MM-DD) parse as UTC midnight, which renders
    // a day early in US timezones. Treat them as local noon instead.
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T12:00:00` : iso
    const d = new Date(normalized)
    if (Number.isNaN(d.getTime())) return ''
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function GuestbookPage() {
    const [entries, setEntries] = useState<GuestbookEntry[]>([])
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [notConfigured, setNotConfigured] = useState(false)

    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [message, setMessage] = useState('')
    const [website, setWebsite] = useState('')
    const [turnstileToken, setTurnstileToken] = useState('')
    const [turnstileKey, setTurnstileKey] = useState(0)
    const [turnstileError, setTurnstileError] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState<string | null>(null)
    const [formSuccess, setFormSuccess] = useState(false)

    const [showAdmin, setShowAdmin] = useState(false)
    const [adminToken, setAdminToken] = useState('')
    const [adminUnlocked, setAdminUnlocked] = useState(false)
    const [adminError, setAdminError] = useState<string | null>(null)
    const [deletingId, setDeletingId] = useState<string | null>(null)

    const turnstileConfigured = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)

    useEffect(() => {
        let cancelled = false
        fetch('/api/guestbook')
            .then(async (res) => {
                const data = (await res.json()) as {
                    ok?: boolean
                    configured?: boolean
                    entries?: GuestbookEntry[]
                    error?: string
                }
                if (cancelled) return
                if (!data.ok) {
                    setLoadError(data.error ?? 'Could not load the guestbook.')
                    return
                }
                setNotConfigured(data.configured === false)
                setEntries(Array.isArray(data.entries) ? data.entries : [])
            })
            .catch(() => {
                if (!cancelled) setLoadError('Could not load the guestbook.')
            })
            .finally(() => {
                if (!cancelled) setLoading(false)
            })
        try {
            const saved = window.sessionStorage.getItem(ADMIN_TOKEN_KEY)
            if (saved) {
                setAdminToken(saved)
                setAdminUnlocked(true)
            }
        } catch {
            // sessionStorage unavailable; admin just stays locked.
        }
        return () => {
            cancelled = true
        }
    }, [])

    function resetTurnstile() {
        setTurnstileToken('')
        setTurnstileKey((k) => k + 1)
        setTurnstileError(null)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setFormError(null)
        setFormSuccess(false)
        if (!firstName.trim() || !lastName.trim()) {
            setFormError('Please add your first and last name.')
            return
        }
        if (!message.trim()) {
            setFormError('Please write a message.')
            return
        }
        if (turnstileConfigured && !turnstileToken) {
            setTurnstileError('Please wait for the verification to finish, then try again.')
            return
        }
        setSubmitting(true)
        try {
            const res = await fetch('/api/guestbook', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    firstName: firstName.trim(),
                    lastName: lastName.trim(),
                    message: message.trim(),
                    website: website.trim(),
                    turnstileToken,
                }),
            })
            const data = (await res.json()) as { ok?: boolean; entry?: GuestbookEntry; error?: string }
            if (!res.ok || !data.ok || !data.entry) {
                setFormError(data.error ?? 'Something went wrong. Please try again.')
                return
            }
            setEntries((prev) => [data.entry as GuestbookEntry, ...prev])
            setFirstName('')
            setLastName('')
            setMessage('')
            setWebsite('')
            resetTurnstile()
            setFormSuccess(true)
            trackEvent('guestbook_sign')
        } catch {
            setFormError('Something went wrong. Please try again.')
        } finally {
            setSubmitting(false)
        }
    }

    function unlockAdmin() {
        if (!adminToken.trim()) {
            setAdminError('Enter the admin token to unlock delete.')
            return
        }
        try {
            window.sessionStorage.setItem(ADMIN_TOKEN_KEY, adminToken.trim())
        } catch {
            // sessionStorage unavailable; keep the token in memory only.
        }
        setAdminToken(adminToken.trim())
        setAdminUnlocked(true)
        setAdminError(null)
        setShowAdmin(false)
    }

    function lockAdmin() {
        try {
            window.sessionStorage.removeItem(ADMIN_TOKEN_KEY)
        } catch {
            // Ignore.
        }
        setAdminToken('')
        setAdminUnlocked(false)
    }

    async function handleDelete(entry: GuestbookEntry) {
        if (!window.confirm(`Delete the entry from ${entry.firstName} ${entry.lastName}?`)) return
        setDeletingId(entry.id)
        try {
            const res = await fetch(`/api/guestbook?id=${encodeURIComponent(entry.id)}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${adminToken}` },
            })
            const data = (await res.json()) as { ok?: boolean; error?: string }
            if (!res.ok || !data.ok) {
                if (res.status === 401) {
                    setAdminError('Wrong token. Delete is locked again.')
                    lockAdmin()
                } else {
                    setFormError(data.error ?? 'Could not delete the entry.')
                }
                return
            }
            setEntries((prev) => prev.filter((item) => item.id !== entry.id))
        } catch {
            setFormError('Could not delete the entry. Please try again.')
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <main id="main-content" className="min-h-screen selection:bg-rose-500/30">
            <div className="relative pt-40 pb-24 px-6 min-h-[80vh] flex flex-col items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="max-w-2xl w-full text-center space-y-8"
                >
                    <h1 className="text-5xl md:text-7xl font-serif italic text-zinc-900 dark:text-white mb-4">
                        Guestbook
                    </h1>
                    <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-lg mx-auto leading-relaxed">
                        Leave a note, say hello, or just let me know you were here.
                        It&apos;s a digital record of our paths crossing.
                    </p>

                    {/* Sign form */}
                    <form onSubmit={handleSubmit} className="max-w-md mx-auto w-full mt-12 space-y-4 text-left">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label
                                    htmlFor="guestbook-first-name"
                                    className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                                >
                                    First name *
                                </label>
                                <input
                                    id="guestbook-first-name"
                                    type="text"
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    placeholder="Ada"
                                    maxLength={50}
                                    className="w-full px-4 py-3 bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/10 backdrop-blur-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-all"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="guestbook-last-name"
                                    className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                                >
                                    Last name *
                                </label>
                                <input
                                    id="guestbook-last-name"
                                    type="text"
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    placeholder="Lovelace"
                                    maxLength={50}
                                    className="w-full px-4 py-3 bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/10 backdrop-blur-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-all"
                                />
                            </div>
                        </div>
                        <div>
                            <label
                                htmlFor="guestbook-message"
                                className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                            >
                                Message *
                            </label>
                            <textarea
                                id="guestbook-message"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Sign the guestbook..."
                                rows={3}
                                maxLength={500}
                                className="w-full px-4 py-3 bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/10 backdrop-blur-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-all resize-none"
                            />
                        </div>
                        {/* Honeypot: hidden from real visitors, bots that fill every field trip it. */}
                        <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-0 overflow-hidden">
                            <label htmlFor="guestbook-website">Website</label>
                            <input
                                id="guestbook-website"
                                type="text"
                                tabIndex={-1}
                                autoComplete="off"
                                value={website}
                                onChange={(e) => setWebsite(e.target.value)}
                            />
                        </div>
                        <TurnstileWidget
                            resetKey={turnstileKey}
                            onToken={(token) => {
                                setTurnstileToken(token)
                                setTurnstileError(null)
                            }}
                            onExpire={() => setTurnstileToken('')}
                            onError={() => setTurnstileToken('')}
                        />
                        {turnstileError && (
                            <p className="text-sm text-red-600 dark:text-red-400">{turnstileError}</p>
                        )}
                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl hover:scale-[1.02] active:scale-[0.99] transition-transform disabled:opacity-60"
                        >
                            <Send size={18} />
                            {submitting ? 'Signing...' : 'Sign the guestbook'}
                        </button>
                        {formError && (
                            <p className="text-sm text-red-600 dark:text-red-400">{formError}</p>
                        )}
                        {formSuccess && (
                            <p className="text-sm text-green-700 dark:text-green-400">
                                Thanks, your note is in the guestbook.
                            </p>
                        )}
                        {notConfigured && (
                            <p className="text-sm text-zinc-500 dark:text-zinc-500">
                                The guestbook is still being set up, new notes will appear once it is.
                            </p>
                        )}
                    </form>

                    {/* Admin unlock (owner only) */}
                    <div className="max-w-md mx-auto w-full text-right">
                        {adminUnlocked ? (
                            <button
                                type="button"
                                onClick={lockAdmin}
                                className="text-xs text-zinc-500 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white underline underline-offset-2"
                            >
                                Admin unlocked, lock
                            </button>
                        ) : showAdmin ? (
                            <span className="inline-flex items-center gap-2">
                                <input
                                    type="password"
                                    value={adminToken}
                                    onChange={(e) => setAdminToken(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') unlockAdmin()
                                    }}
                                    placeholder="Admin token"
                                    aria-label="Admin token"
                                    className="w-44 px-3 py-1.5 text-sm bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/10 rounded-lg focus:outline-none text-zinc-900 dark:text-white"
                                />
                                <button
                                    type="button"
                                    onClick={unlockAdmin}
                                    className="text-xs px-3 py-1.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-lg"
                                >
                                    Unlock
                                </button>
                            </span>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setShowAdmin(true)}
                                className="text-xs text-zinc-500 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white underline underline-offset-2"
                            >
                                Admin
                            </button>
                        )}
                        {adminError && (
                            <p className="text-sm text-red-600 dark:text-red-400 mt-2">{adminError}</p>
                        )}
                    </div>

                    {/* Entries */}
                    <div className="mt-8 grid gap-6 text-left">
                        {loading && (
                            <p className="text-zinc-500 dark:text-zinc-500 text-center">
                                Loading the guestbook...
                            </p>
                        )}
                        {!loading && loadError && (
                            <p className="text-red-600 dark:text-red-400 text-center">{loadError}</p>
                        )}
                        {!loading && !loadError && entries.length === 0 && (
                            <p className="text-zinc-500 dark:text-zinc-500 text-center">
                                No notes yet, be the first to sign.
                            </p>
                        )}
                        {entries.map((entry) => (
                            <div
                                key={entry.id}
                                className="relative p-6 rounded-2xl bg-white/40 dark:bg-white/5 border border-zinc-200/50 dark:border-white/5 backdrop-blur-sm"
                            >
                                {adminUnlocked && (
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(entry)}
                                        disabled={deletingId === entry.id}
                                        aria-label={`Delete entry from ${entry.firstName} ${entry.lastName}`}
                                        className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-red-600 dark:hover:text-red-400 transition-colors disabled:opacity-50"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                )}
                                <p className="text-zinc-800 dark:text-zinc-200 font-serif italic text-lg whitespace-pre-line">
                                    &ldquo;{entry.message}&rdquo;
                                </p>
                                <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-4 uppercase tracking-widest font-semibold">
                                    — {entry.firstName} {entry.lastName}
                                    {formatDate(entry.createdAt) ? ` · ${formatDate(entry.createdAt)}` : ''}
                                </p>
                            </div>
                        ))}
                        {PLACEHOLDER_ENTRIES.map((item) => (
                            <div
                                key={item.name}
                                className="p-6 rounded-2xl bg-white/40 dark:bg-white/5 border border-zinc-200/50 dark:border-white/5 backdrop-blur-sm"
                            >
                                <p className="text-zinc-800 dark:text-zinc-200 font-serif italic text-lg">
                                    &ldquo;{item.message}&rdquo;
                                </p>
                                <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-4 uppercase tracking-widest font-semibold">
                                    — {item.name}
                                    {formatDate(item.date) ? ` · ${formatDate(item.date)}` : ''}
                                </p>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </main>
    )
}
