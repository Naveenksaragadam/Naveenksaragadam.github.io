'use client'

import { ReactNode } from 'react'

// Trial wrapper (Dec 3): Apple-style pin for the rest of the homepage sections,
// desktop only. The section keeps its natural height — nothing is clipped.
// Short sections hold in the viewport for ~1 screen of scrolling; tall ones
// (e.g. Timeline) hold less, because there's too much content to fit one
// screen. Mobile scrolls normally (no pin). Revert by removing the wrapper
// from ClientHome.
export default function PinnedSection({ children }: { children: ReactNode }) {
    return (
        <div className="relative lg:min-h-[200vh]">
            <div className="lg:sticky lg:top-0 lg:min-h-screen lg:flex lg:flex-col lg:justify-center">
                <div className="w-full">{children}</div>
            </div>
        </div>
    )
}
