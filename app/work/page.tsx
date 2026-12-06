'use client'

import Projects from "../components/Projects";

export default function Work() {
    return (
        <main id="main-content" className="relative w-full min-h-screen pt-32 selection:bg-purple-500/30">
            <h1 className="sr-only">Selected Work</h1>

            <div className="pt-20">
                <Projects />
            </div>
        </main>
    )
}
