'use client'

/**
 * SectionBackground — the "Selected Work" background, shared.
 *
 * Every content section gets the same treatment, anchored to its own
 * box: a purple glow top-left, a blue glow bottom-right, and the
 * 32px grid — the exact markup Projects (Selected Work) already had.
 * It layers over the fixed GlobalBackground, which is why Selected
 * Work used to look richer than the sections around it.
 *
 * Usage: first child of a `relative` section (add overflow-hidden so
 * the -20% glow blobs clip at the section edge, like Projects).
 */
export default function SectionBackground() {
    return (
        <div className="absolute inset-0 z-[-1] pointer-events-none" aria-hidden="true" suppressHydrationWarning>
            <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-purple-200/40 dark:bg-purple-900/10 rounded-full blur-[120px] pointer-events-none mix-blend-multiply dark:mix-blend-screen" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] bg-blue-200/40 dark:bg-blue-900/10 rounded-full blur-[100px] pointer-events-none mix-blend-multiply dark:mix-blend-screen" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
        </div>
    )
}
