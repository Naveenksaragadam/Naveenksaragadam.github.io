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
