'use client'

import { ReactNode, useEffect } from 'react'
import Lenis from 'lenis'
import { setLenisInstance } from '@/lib/lenis'

export default function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Lenis defaults are duration 1.2 / multipliers 1. The previous
    // duration 0.5 with this exponential ease stopped the scroll abruptly
    // (floaty, then a hard stop), and wheel 1.2 / touch 1.5 made content
    // travel faster than the input — touch must track the finger 1:1.
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1,
    })

    // Respect user preference for reduced motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mediaQuery.matches) {
      lenis.destroy()
      return // Exit early if reduced motion is preferred
    }

    // Register the instance so overlays (GlobalMenu) can stop Lenis while
    // they are open. Body overflow:hidden alone cannot stop it — Lenis
    // drives window scrolling itself.
    setLenisInstance(lenis)

    // Handle scroll position based on navigation type
    const navigationEntries = performance.getEntriesByType('navigation')
    if (navigationEntries.length > 0) {
      const navigationEntry = navigationEntries[0] as PerformanceNavigationTiming
      if (navigationEntry.type !== 'reload') {
        lenis.scrollTo(0, { immediate: true })
      }
    } else {
      // Fallback for browsers that don't support Navigation Timing API Level 2 consistently
      lenis.scrollTo(0, { immediate: true })
    }

    function raf(time: number) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }

    requestAnimationFrame(raf)

    return () => {
      setLenisInstance(null)
      lenis.destroy()
    }
  }, [])

  return <>{children}</>
}
