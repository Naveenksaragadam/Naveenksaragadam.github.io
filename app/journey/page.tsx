'use client'

import { useEffect } from 'react'
import NewHero from "../components/experience/NewHero"
import Timeline from "../components/experience/Timeline"
import Education from "../components/experience/Education"
import ContributionGraph from "../components/experience/ContributionGraph"
import BentoGrid from "../components/BentoGrid"
import SectionSeparator from "../components/SectionSeparator"

export default function ExperiencePage() {
    // Land on the Timeline when arriving with #experience (direct load,
    // or a link from another page). The 300vh pinned hero above it makes
    // the browser's default hash scroll unreliable, so re-assert it on
    // mount and on later hash changes.
    useEffect(() => {
        const scrollToHash = (smooth: boolean) => {
            if (window.location.hash !== '#experience') return
            const el = document.getElementById('experience')
            if (el) el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
        }
        scrollToHash(false)
        const onHashChange = () => scrollToHash(true)
        window.addEventListener('hashchange', onHashChange)
        return () => window.removeEventListener('hashchange', onHashChange)
    }, [])

    return (
        <main id="main-content" className="min-h-screen text-zinc-900 dark:text-white selection:bg-purple-500/30">
            <h1 className="sr-only">Journey</h1>

            {/* Main Content */}
            <NewHero />

            <SectionSeparator />

            <Timeline featuredOnly />

            <SectionSeparator />

            <Education />

            <SectionSeparator />

            <ContributionGraph />

            <SectionSeparator />

            <BentoGrid />

            {/* Bottom Spacing */}
            <div className="h-32" />
        </main>
    )
}
