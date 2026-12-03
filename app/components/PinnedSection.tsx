'use client'

import { ReactNode } from 'react'

// Trial wrapper (Dec 3): Apple-style pin for the rest of the homepage sections,
// desktop only. The section keeps its natural height — nothing is clipped.
// Short sections hold in the viewport for ~1 screen of scrolling; tall ones
// (e.g. Timeline) hold less, because there's too much content to fit one
// screen. Mobile scrolls normally (no pin). Revert by removing the wrapper
// from ClientHome.
// hold: 'minimal' = a brief beat (110vh outer), 'tight' = a short hold (125vh),
// 'short' = ~half a screen of hold (150vh outer), 'normal' = ~1 screen (200vh),
// 'long' = ~2 screens (300vh). Default 'normal'.
// compact: for short items (e.g. Timeline roles) — the inner hugs the content
// instead of forcing a full viewport, and the outer is just 90vh, so the pin
// is a brief beat and the gap to the next item stays small. Use instead of
// hold for items shorter than a screen.
export default function PinnedSection({ children, hold = 'normal', compact = false }: { children: ReactNode, hold?: 'minimal' | 'tight' | 'short' | 'normal' | 'long', compact?: boolean }) {
    const outerMinH = compact ? 'lg:min-h-[90vh]' : hold === 'minimal' ? 'lg:min-h-[110vh]' : hold === 'tight' ? 'lg:min-h-[125vh]' : hold === 'short' ? 'lg:min-h-[150vh]' : hold === 'long' ? 'lg:min-h-[300vh]' : 'lg:min-h-[200vh]'
    const innerClass = compact ? "lg:sticky lg:top-0" : "lg:sticky lg:top-0 lg:min-h-screen lg:flex lg:flex-col lg:justify-center"
    return (
        <div className={`relative ${outerMinH}`}>
            <div className={innerClass}>
                <div className="w-full">{children}</div>
            </div>
        </div>
    )
}
