'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Image from 'next/image'

/**
 * Living mark (Option B).
 *
 * The NS monogram sits fixed top-left and reacts to the page:
 * - at the top it is full size; once you scroll ~80px past the top
 *   it shrinks to 80% and stays compact while you read;
 * - on hover it picks up a soft blue -> cyan glow from the neon
 *   system; on press it dips to 0.97.
 *
 * Scroll state comes from an IntersectionObserver on the
 * #top-sentinel in layout.tsx (root expanded 80px above the
 * viewport) — no scroll listeners. All motion is transform/opacity only, ~250ms ease-out,
 * and drops out entirely under prefers-reduced-motion.
 *
 * The old mix-blend-difference is gone: the mark's colour is
 * explicit now — white on dark, inverted to near-black on light —
 * so it never colour-shifts over the glows or tile photos.
 */
export default function Logo() {
    const [scrolled, setScrolled] = useState(false)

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
            {/* Scroll shrink: full size at the top, 80% once past the hero. */}
            <div
                className={`logo-shrink relative w-full h-full transition-transform duration-300 ease-out motion-reduce:transition-none ${scrolled ? 'scale-[0.8]' : 'scale-100'}`}
            >
                {/* Hover glow + press feedback. */}
                <div className="logo-glow relative w-full h-full hover:scale-105 active:scale-[0.97] transition-transform duration-300 ease-out motion-reduce:transition-none">
                    <Image
                        src="/logo.png"
                        alt=""
                        fill
                        className="object-contain invert dark:invert-0"
                        sizes="(max-width: 768px) 48px, 64px"
                        priority
                    />
                </div>
            </div>
        </motion.button>
    )
}
