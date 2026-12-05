'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Eye, EyeOff, Lock, Pencil, Send, Trash2 } from 'lucide-react'
import TurnstileWidget from '../components/TurnstileWidget'
import { trackEvent } from '@/lib/analytics'

interface GuestbookEntry {
    id: string
    firstName: string
    lastName: string
    message: string
    createdAt: string
}

const ADMIN_SESSION_KEY = 'gb-admin-session'

// Public display name: first name plus the last-name initial only.
// The full last name is still collected on the form and stored, it is
// just never shown to visitors. Owner-only UI (delete confirm) keeps
// the full name so entries can be told apart.
function displayName(firstName: string, lastName: string): string {
    const initial = lastName.trim().charAt(0)
    return initial ? `${firstName} ${initial}.` : firstName
}

// Checks the admin token against the server without deleting anything.
// DELETE with no id is the unlock probe: 200 means the token is valid,
// and a valid unlock returns a 24h session bound to this IP.
async function verifyToken(token: string): Promise<{ valid: boolean; session?: string }> {
    try {
        const res = await fetch('/api/guestbook', {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) return { valid: false }
        const data = (await res.json()) as { session?: string }
        return { valid: true, session: data.session }
    } catch {
        return { valid: false }
    }
}

// Is a saved admin session still valid for this IP? The page starts
// locked on every load; a session only keeps it unlocked for the IP
// that unlocked it, and nowhere else.
async function checkAdminSession(session: string): Promise<boolean> {
    try {
        const res = await fetch('/api/guestbook?admin=1', {
            headers: { 'x-admin-session': session },
        })
        if (!res.ok) return false
        const data = (await res.json()) as { unlocked?: boolean }
        return data.unlocked === true
    } catch {
        return false
    }
}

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
    const [adminSession, setAdminSession] = useState('')
    const [showToken, setShowToken] = useState(false)
    const [adminUnlocked, setAdminUnlocked] = useState(false)
    const [adminError, setAdminError] = useState<string | null>(null)
    const [unlocking, setUnlocking] = useState(false)
    const [deletingId, setDeletingId] = useState<string | null>(null)

    const [editingId, setEditingId] = useState<string | null>(null)
    const [editFirstName, setEditFirstName] = useState('')
    const [editLastName, setEditLastName] = useState('')
    const [editMessage, setEditMessage] = useState('')
    const [editError, setEditError] = useState<string | null>(null)
    const [savingEdit, setSavingEdit] = useState(false)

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
            const saved = window.sessionStorage.getItem(ADMIN_SESSION_KEY)
            if (saved) {
                // A saved session is checked against this IP, not
                // trusted: it only stays unlocked for the IP that
                // unlocked it. Anyone else, or a different IP, starts
                // locked, and a bad session is cleared.
                checkAdminSession(saved).then((unlocked) => {
                    if (cancelled) return
                    if (unlocked) {
                        setAdminSession(saved)
                        setAdminUnlocked(true)
                    } else {
                        try {
                            window.sessionStorage.removeItem(ADMIN_SESSION_KEY)
                        } catch {
                            // Ignore.
                        }
                    }
                })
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

    async function unlockAdmin() {
        const token = adminToken.trim()
        if (!token) {
            setAdminError('Enter the token.')
            return
        }
        setAdminError(null)
        setUnlocking(true)
        try {
            // The token is checked against the server before unlocking,
            // so a wrong token fails here instead of at delete time.
            // The feedback is success or failure only, no admin detail.
            // A valid unlock returns an IP-bound session; the page
            // stores the session, never the raw token, and the pasted
            // token is cleared from the input.
            const { valid, session } = await verifyToken(token)
            if (!valid) {
                setAdminError('Wrong token. Please try again.')
                return
            }
            if (session) {
                setAdminSession(session)
                try {
                    window.sessionStorage.setItem(ADMIN_SESSION_KEY, session)
                } catch {
                    // sessionStorage unavailable; unlock lasts for this page only.
                }
            }
            setAdminToken('')
            setAdminUnlocked(true)
            setShowAdmin(false)
        } finally {
            setUnlocking(false)
        }
    }

    function lockAdmin() {
        try {
            window.sessionStorage.removeItem(ADMIN_SESSION_KEY)
        } catch {
            // Ignore.
        }
        setAdminToken('')
        setAdminSession('')
        setAdminUnlocked(false)
    }

    function startEdit(entry: GuestbookEntry) {
        setEditingId(entry.id)
        setEditFirstName(entry.firstName)
        setEditLastName(entry.lastName)
        setEditMessage(entry.message)
        setEditError(null)
    }

    function cancelEdit() {
        setEditingId(null)
        setEditFirstName('')
        setEditLastName('')
        setEditMessage('')
        setEditError(null)
    }

    async function handleEdit(entry: GuestbookEntry) {
        if (!editFirstName.trim() || !editLastName.trim()) {
            setEditError('Please add a first and last name.')
            return
        }
        if (!editMessage.trim()) {
            setEditError('Please write a message.')
            return
        }
        setEditError(null)
        setSavingEdit(true)
        try {
            // Edit is authorized by the same IP-bound session as delete.
            const res = await fetch(`/api/guestbook?id=${encodeURIComponent(entry.id)}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'x-admin-session': adminSession,
                },
                body: JSON.stringify({
                    firstName: editFirstName.trim(),
                    lastName: editLastName.trim(),
                    message: editMessage.trim(),
                }),
            })
            const data = (await res.json()) as { ok?: boolean; entry?: GuestbookEntry; error?: string }
            if (!res.ok || !data.ok || !data.entry) {
                if (res.status === 401) {
                    setAdminError('Session expired. Please unlock and try again.')
                    lockAdmin()
                    setEditingId(null)
                } else {
                    setEditError(data.error ?? 'Could not update the entry.')
                }
                return
            }
            setEntries((prev) =>
                prev.map((item) => (item.id === entry.id ? (data.entry as GuestbookEntry) : item))
            )
            cancelEdit()
        } catch {
            setEditError('Could not update the entry. Please try again.')
        } finally {
            setSavingEdit(false)
        }
    }

    async function handleDelete(entry: GuestbookEntry) {
        if (!window.confirm(`Delete the entry from ${entry.firstName} ${entry.lastName}?`)) return
        setDeletingId(entry.id)
        try {
            // Delete is authorized by the IP-bound session, not the raw
            // token: only a token-holder could have minted it, and it
            // only works from the IP that unlocked.
            const res = await fetch(`/api/guestbook?id=${encodeURIComponent(entry.id)}`, {
                method: 'DELETE',
                headers: { 'x-admin-session': adminSession },
            })
            const data = (await res.json()) as { ok?: boolean; error?: string }
            if (!res.ok || !data.ok) {
                if (res.status === 401) {
                    setAdminError('Delete is locked again.')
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
                                    placeholder="John"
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
                                    placeholder="Doe"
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

                    {/* Admin unlock (owner only). Deliberately discreet:
                        a small lock icon, no "Admin" label anywhere a
                        visitor can see, so nothing hints at delete. */}
                    <div className="max-w-md mx-auto w-full text-right">
                        {adminUnlocked ? (
                            <button
                                type="button"
                                onClick={lockAdmin}
                                className="text-xs text-zinc-500 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white underline underline-offset-2"
                            >
                                Unlocked, lock
                            </button>
                        ) : showAdmin ? (
                            <span className="inline-flex items-center gap-2">
                                <span className="relative inline-flex items-center">
                                    <input
                                        type={showToken ? 'text' : 'password'}
                                        value={adminToken}
                                        onChange={(e) => setAdminToken(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') unlockAdmin()
                                        }}
                                        placeholder="Token"
                                        aria-label="Token"
                                        className="w-44 px-3 py-1.5 pr-9 text-sm bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/10 rounded-lg focus:outline-none text-zinc-900 dark:text-white"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowToken((v) => !v)}
                                        aria-label={showToken ? 'Hide token' : 'Show token'}
                                        className="absolute right-2 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                                    >
                                        {showToken ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </span>
                                <button
                                    type="button"
                                    onClick={unlockAdmin}
                                    disabled={unlocking}
                                    className="text-xs px-3 py-1.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-lg disabled:opacity-60"
                                >
                                    {unlocking ? 'Checking...' : 'Unlock'}
                                </button>
                            </span>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setShowAdmin(true)}
                                aria-label="Admin"
                                className="p-1 text-zinc-300 dark:text-zinc-700 hover:text-zinc-500 dark:hover:text-zinc-400 transition-colors"
                            >
                                <Lock size={14} />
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
                                {adminUnlocked && editingId !== entry.id && (
                                    <div className="absolute top-4 right-4 flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() => startEdit(entry)}
                                            aria-label={`Edit entry from ${entry.firstName} ${entry.lastName}`}
                                            className="p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(entry)}
                                            disabled={deletingId === entry.id}
                                            aria-label={`Delete entry from ${entry.firstName} ${entry.lastName}`}
                                            className="p-2 text-zinc-400 hover:text-red-600 dark:hover:text-red-400 transition-colors disabled:opacity-50"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                )}
                                {editingId === entry.id ? (
                                    <div className="space-y-3">
                                        <div className="grid grid-cols-2 gap-3">
                                            <input
                                                value={editFirstName}
                                                onChange={(e) => setEditFirstName(e.target.value)}
                                                aria-label="First name"
                                                className="w-full px-4 py-3 bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/10 backdrop-blur-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-all"
                                            />
                                            <input
                                                value={editLastName}
                                                onChange={(e) => setEditLastName(e.target.value)}
                                                aria-label="Last name"
                                                className="w-full px-4 py-3 bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/10 backdrop-blur-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-all"
                                            />
                                        </div>
                                        <textarea
                                            value={editMessage}
                                            onChange={(e) => setEditMessage(e.target.value)}
                                            rows={3}
                                            aria-label="Message"
                                            className="w-full px-4 py-3 bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/10 backdrop-blur-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-all resize-none"
                                        />
                                        {editError && (
                                            <p className="text-sm text-red-600 dark:text-red-400">{editError}</p>
                                        )}
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(entry)}
                                                disabled={savingEdit}
                                                className="px-4 py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl text-sm disabled:opacity-60"
                                            >
                                                {savingEdit ? 'Saving...' : 'Save'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={cancelEdit}
                                                className="px-4 py-2 bg-zinc-200/60 dark:bg-white/10 text-zinc-700 dark:text-zinc-300 rounded-xl text-sm"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <p
                                            className={`text-zinc-800 dark:text-zinc-200 font-serif italic text-lg whitespace-pre-line ${
                                                adminUnlocked ? 'pr-20' : ''
                                            }`}
                                        >
                                            &ldquo;{entry.message}&rdquo;
                                        </p>
                                        <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-4 uppercase tracking-widest font-semibold">
                                            — {displayName(entry.firstName, entry.lastName)}
                                            {formatDate(entry.createdAt) ? ` · ${formatDate(entry.createdAt)}` : ''}
                                        </p>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </main>
    )
}
