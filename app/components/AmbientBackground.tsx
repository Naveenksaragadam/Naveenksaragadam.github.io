'use client'

// The ambient background from the Work page — purple gradient glow,
// blue glow, and a fine grid — so the other pages have the same pop
// instead of a flat muted background. Used by the home and journey pages.
export default function AmbientBackground() {
    return (
        <div className="absolute inset-0 z-[-1] pointer-events-none" aria-hidden="true">
            <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-purple-200/40 dark:bg-purple-900/10 rounded-full blur-[120px] pointer-events-none mix-blend-multiply dark:mix-blend-screen" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] bg-blue-200/40 dark:bg-blue-900/10 rounded-full blur-[100px] pointer-events-none mix-blend-multiply dark:mix-blend-screen" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
        </div>
    )
}
