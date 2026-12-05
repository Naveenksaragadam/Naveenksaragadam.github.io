'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'

const CONSENT_KEY = 'cookie-consent'

// Cookie consent banner. Shows once on first visit, until the visitor
// chooses Accept or Decline. The choice is saved in local storage on
// their device (not a cookie) and the banner stays hidden afterwards.
// This site sets no tracking cookies; the only real cookies come from
// Calendly when someone books a call.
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
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 24 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    role="region"
                    aria-label="Cookie consent"
                    className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 pointer-events-none"
                >
                    <div className="pointer-events-auto w-full max-w-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 rounded-2xl shadow-lg dark:shadow-black/40 p-5 backdrop-blur-xl">
                        <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                            This site uses minimal cookies. Calendly sets a few when you book a call. No trackers, no ads.{' '}
                            <Link href="/cookies" className="text-zinc-900 dark:text-white underline underline-offset-4 decoration-zinc-300 dark:decoration-white/30 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                                Cookie Policy
                            </Link>
                        </p>
                        <div className="mt-4 flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => choose('accepted')}
                                className="px-5 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-black text-sm font-semibold rounded-xl hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
                            >
                                Accept
                            </button>
                            <button
                                type="button"
                                onClick={() => choose('declined')}
                                className="px-5 py-2.5 bg-transparent border border-zinc-200 dark:border-white/15 text-zinc-700 dark:text-zinc-200 text-sm font-semibold rounded-xl hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors"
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
