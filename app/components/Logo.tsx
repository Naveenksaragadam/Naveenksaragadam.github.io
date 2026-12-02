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
 * so it causes no reflows.
 *
 * Deliberately built ONLY from pieces already proven in this
 * browser: framer-motion for every visual change (entrance,
 * shrink, hover glow, press dip — all inline transforms/filters,
 * no stylesheet dependency), the original mix-blend-difference
 * for the mark's colour, Tailwind layout classes, and a plain
 * <img> (the file is 11KB; the optimizer buys nothing and its
 * native sharp binary is one more thing that can fail). The
 * earlier plain-CSS version (filter invert, scale property) went
 * invisible on the user's Brave after the living-mark change,
 * while the original rendered fine — so no new CSS mechanism
 * is used here at all.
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
            initial={{ opacity: 0, x: -20, scale: 1 }}
            animate={{ opacity: 1, x: 0, scale: shrunk ? 0.8 : 1 }}
            transition={{
                opacity: { duration: 0.8, delay: 0.2 },
                x: { duration: 0.8, delay: 0.2 },
                scale: { duration: 0.3, ease: 'easeOut' },
            }}
            whileHover={{
                scale: shrunk ? 0.84 : 1.05,
                filter: 'drop-shadow(0 0 10px rgba(59, 130, 246, 0.65)) drop-shadow(0 0 18px rgba(34, 211, 238, 0.45))',
            }}
            whileTap={{ scale: 0.97 }}
            className="fixed top-8 left-8 z-50 w-[51.4px] h-[51.4px] md:w-[68.5px] md:h-[68.5px] flex items-center justify-center cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
            {/* Plain img, not next/image: no optimizer dependency. */}
            <img
                src="/logo.png"
                alt=""
                width={195}
                height={195}
                className="h-full w-full object-contain mix-blend-difference"
            />
        </motion.button>
    )
}
