'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'

const CONSENT_KEY = 'cookie-consent'

// Minimal cookie consent banner. A single slim pill at the bottom, shown
// once on first visit until the visitor chooses Accept or Decline. The
// choice is saved in local storage on their device (not a cookie) and the
// banner stays hidden afterwards. This site sets no tracking cookies; the
// only real cookies come from Calendly when someone books a call.
export default function CookieBanner() {
    const [visible, setVisible] = useState(false)

    useEffect(() => {
        try {
            if (!window.localStorage.getItem(CONSENT_KEY)) {
                setVisible(true)
            }
        } catch {
            setVisible(true)
        }
    }, [])

    const choose = (value: 'accepted' | 'declined') => {
        try {
            window.localStorage.setItem(CONSENT_KEY, value)
        } catch {
            // If storage is unavailable, just hide the banner for this visit.
        }
        setVisible(false)
    }

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 16 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    role="region"
                    aria-label="Cookie consent"
                    className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-4 pointer-events-none"
                >
                    <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-full border border-zinc-200 dark:border-white/10 bg-white/90 dark:bg-zinc-900/90 px-5 py-2.5 shadow-lg dark:shadow-black/40 backdrop-blur-xl">
                        <p className="text-xs text-zinc-600 dark:text-zinc-300">
                            Minimal cookies, no trackers.{' '}
                            <Link href="/cookies" className="text-zinc-900 dark:text-white underline underline-offset-4 decoration-zinc-300 dark:decoration-white/30 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                                Cookie Policy
                            </Link>
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => choose('accepted')}
                                className="rounded-full bg-zinc-900 dark:bg-white px-4 py-1.5 text-xs font-semibold text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
                            >
                                Accept
                            </button>
                            <button
                                type="button"
                                onClick={() => choose('declined')}
                                className="rounded-full px-3 py-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
                            >
                                Decline
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
