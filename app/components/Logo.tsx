'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

/**
 * Living mark (Option B).
 *
 * The NS monogram sits fixed top-left and reacts to the page:
 * - at the top it is full size; while you are actively scrolling
 *   past the first 80px it shrinks to 80%; when scrolling pauses
 *   it grows back to 100% so it is always readable at rest;
 * - on hover it picks up a soft blue -> cyan glow from the neon
 *   system; on press it dips to 0.97.
 *
 * Scroll position comes from an IntersectionObserver on the
 * #top-sentinel in layout.tsx (root expanded 80px above the
 * viewport). Scroll activity comes from a passive scroll listener
 * that only flips a boolean on a 900ms timer — it reads no layout,
 * so it causes no reflows. All motion is transform/scale/opacity
 * only, ~300ms ease-out, and drops out entirely under
 * prefers-reduced-motion.
 *
 * The mark is a plain <img>, not next/image, on purpose: the
 * optimizer route (/_next/image) depends on the native sharp
 * binary, and a broken sharp install renders the logo as an
 * empty box with nothing visible — exactly the failure seen on
 * 2026-12-02. The file is 11KB; optimization buys nothing.
 * Its colour is explicit, not blended: the PNG is a white mark, inverted to near-black on light mode by the plain-CSS
 * .logo-mark rule (not a Tailwind utility — the scanner has dropped
 * generated utilities on rebuild before, and a missing invert makes
 * the white mark invisible on white). Same reason the shrink uses
 * plain CSS (.logo-shrink.is-shrunk) instead of scale-[0.8].
 */
export default function Logo() {
    const [scrolled, setScrolled] = useState(false)
    const [scrolling, setScrolling] = useState(false)
    const pauseTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        const sentinel = document.getElementById('top-sentinel')
        if (!sentinel) return
        const observer = new IntersectionObserver(
            ([entry]) => setScrolled(!entry.isIntersecting),
            // Expand the root 80px above the viewport: the sentinel at
            // the top of the page stays intersecting until it has moved
            // 80px past the top edge, so the shrink kicks in after 80px
            // of scroll. (A negative top margin would shrink the root
            // and mark it scrolled even at scroll position 0.)
            { rootMargin: '80px 0px 0px 0px' }
        )
        observer.observe(sentinel)
        return () => observer.disconnect()
    }, [])

    // Scrolling pauses -> back to 100%. The listener only flips a
    // boolean and rearms a timer; it never reads layout.
    useEffect(() => {
        const onScroll = () => {
            setScrolling(true)
            if (pauseTimer.current) clearTimeout(pauseTimer.current)
            pauseTimer.current = setTimeout(() => setScrolling(false), 900)
        }
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => {
            window.removeEventListener('scroll', onScroll)
            if (pauseTimer.current) clearTimeout(pauseTimer.current)
        }
    }, [])

    const shrunk = scrolled && scrolling

    return (
        <motion.button
            type="button"
            aria-label="Back to top"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="fixed top-8 left-8 z-50 w-[51.4px] h-[51.4px] md:w-[68.5px] md:h-[68.5px] flex items-center justify-center cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
            {/* Scroll shrink: full size at rest, 80% while scrolling past the hero. */}
            <div className={`logo-shrink relative w-full h-full ${shrunk ? 'is-shrunk' : ''}`}>
                {/* Hover glow + press feedback. */}
                <div className="logo-glow relative w-full h-full">
                    {/* Plain img, not next/image: no optimizer dependency. */}
                    <img
                        src="/logo.png"
                        alt=""
                        width={195}
                        height={195}
                        className="logo-mark h-full w-full object-contain"
                    />
                </div>
            </div>
        </motion.button>
    )
}
