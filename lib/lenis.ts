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

// Whether Lenis is currently stopped (e.g. held by the GlobalMenu lock).
// Read-only state for scroll logic that must not fire while the menu is
// open; it never starts or stops anything itself.
export function isLenisStopped() {
    return lenisInstance?.isStopped ?? false
}

// Kill-switch for an in-flight programmatic scroll. Round-1 takeover
// could only stop the settle loop before it fired; once scrollToPosition
// started its 1.2 s Lenis animation, nothing could interrupt it, and
// while it ran Lenis ignored native scrolls (keyboard jumps are purely
// native) and overwrote them on the next animation frame.
//
// There is no public "cancel" on Lenis: reset() is private in the
// types (and the version range is ^1.3.17, so a private name is not
// something to lean on). The public pair does the same work: stop()
// runs reset() internally — it stops the animator and re-syncs
// animatedScroll/targetScroll to the live scroll position — and
// start() runs reset() again and re-enables input. The wasStopped
// guard matters: if something else already holds Lenis stopped (the
// GlobalMenu lock on the menu branch), start() must not re-enable it.
// No-op when no instance is registered (reduced motion, where Lenis
// is destroyed).
export function cancelProgrammaticScroll() {
    if (!lenisInstance) return
    const wasStopped = lenisInstance.isStopped
    lenisInstance.stop()
    if (!wasStopped) {
        lenisInstance.start()
    }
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
