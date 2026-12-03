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
export default function PinnedSection({ children, hold = 'normal' }: { children: ReactNode, hold?: 'minimal' | 'tight' | 'short' | 'normal' | 'long' }) {
    const outerMinH = hold === 'minimal' ? 'lg:min-h-[110vh]' : hold === 'tight' ? 'lg:min-h-[125vh]' : hold === 'short' ? 'lg:min-h-[150vh]' : hold === 'long' ? 'lg:min-h-[300vh]' : 'lg:min-h-[200vh]'
    return (
        <div className={`relative ${outerMinH}`}>
            <div className="lg:sticky lg:top-0 lg:min-h-screen lg:flex lg:flex-col lg:justify-center">
                <div className="w-full">{children}</div>
            </div>
        </div>
    )
}
