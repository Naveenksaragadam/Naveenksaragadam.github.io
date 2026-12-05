// Shared handle on the one Lenis instance SmoothScroll creates.
//
// GlobalMenu needs it: Lenis owns window wheel/touch scrolling, so
// `body { overflow: hidden }` alone cannot stop the page behind an open
// menu — only `lenis.stop()` can. The instance is registered after the
// reduced-motion check (reduced-motion destroys Lenis, so there is
// nothing to stop) and cleared on cleanup. Every accessor no-ops when
// no instance is registered, so callers never need a null check.
import type Lenis from 'lenis'

let lenisInstance: Lenis | null = null

export function setLenisInstance(instance: Lenis | null) {
    lenisInstance = instance
}

export function stopLenis() {
    lenisInstance?.stop()
}

export function startLenis() {
    lenisInstance?.start()
}

// Scroll to an absolute page position through the registered Lenis
// instance. Programmatic scrolls must go through Lenis: a native
// smooth window.scrollTo fights Lenis (it aborts the native scroll
// mid-flight and freezes the page mid-pin), while a Lenis-owned
// scroll is interrupted cleanly by user input, which re-bases from
// the live position. Fallback when no instance is registered
// (reduced motion, where Lenis is destroyed): an instant native
// scroll, which Lenis adopts cleanly when idle.
export function scrollToPosition(target: number, duration = 1.2, onComplete?: () => void) {
    if (lenisInstance) {
        lenisInstance.scrollTo(target, { duration, onComplete })
    } else {
        window.scrollTo({ top: target, behavior: 'auto' })
        onComplete?.()
    }
}
