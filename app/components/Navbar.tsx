'use client'

import React from 'react'
import { motion, useScroll } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import ThemeToggle from './ThemeToggle'
import { HERO_SETTLED_PROGRESS } from './experience/NewHero'
import { scrollToPosition, cancelProgrammaticScroll } from '@/lib/lenis'

// About Me and Experience are page links, not home-page sections:
// About Me goes to /journey (settled hero), Experience to
// /journey#experience (Timeline). They used to carry sectionIds, which
// made the click handler scroll within the home page instead of
// navigating, so About Me landed on #journey-section and Experience
// scrolled to the top of home.
const navItems = [
    { name: 'Home', href: '/', id: 'home' },
    { name: 'About Me', href: '/journey', id: 'about' },
    { name: 'Experience', href: '/journey#experience', id: 'experience' },
]

export default function Navbar() {
    const pathname = usePathname()
    const [activeTab, setActiveTab] = React.useState('home')
    const { scrollY } = useScroll()
    const [isHomeAnimated, setIsHomeAnimated] = React.useState(false)
    
    // Ref to prevent scroll listener from overriding manual clicks during smooth scroll
    const isManualScrolling = React.useRef(false)

    // Handle scroll and active tab synchronization
    React.useEffect(() => {
        const handleScroll = () => {
            if (isManualScrolling.current) return;

            const currentScroll = scrollY.get()
            
            if (pathname === '/') {
                const viewportHeight = window.innerHeight
                setIsHomeAnimated(currentScroll < viewportHeight * 4.5)
                // No nav item targets a home section anymore: About Me
                // and Experience both live on /journey, so Home is the
                // active tab anywhere on this page.
                setActiveTab('home')
            } else {
                setIsHomeAnimated(false)
                if (pathname === '/journey') {
                    // About Me is active at the top; Experience once the Timeline is in view
                    const expEl = document.getElementById('experience')
                    if (expEl) {
                        setActiveTab(expEl.getBoundingClientRect().top <= window.innerHeight * 0.3 ? 'experience' : 'about')
                    } else {
                        setActiveTab('about')
                    }
                } else if (pathname === '/work') {
                    // /work is no longer in the nav; leave no tab active there
                    setActiveTab('')
                } else {
                    setActiveTab('home')
                }
            }
        }

        handleScroll()
        const unsubscribe = scrollY.on('change', handleScroll)
        return () => unsubscribe()
    }, [pathname, scrollY])

    // Smooth-scroll helper shared by the in-page nav targets. While it
    // runs, the scroll listener above is paused so it cannot override
    // the tab the user just clicked. The scroll itself is Lenis-owned:
    // the old framer-motion spring wrote window.scrollTo on every
    // frame, which fights Lenis and freezes the page mid-pin when the
    // visitor wheels during it. A wheel, touch, or scroll key from the
    // visitor ends the programmatic scroll and the tab listener resumes
    // tracking their scroll instead of staying frozen on the clicked tab.
    const smoothScrollTo = (position: number) => {
        isManualScrolling.current = true
        let done = false
        function finish() {
            if (done) return
            done = true
            window.removeEventListener('wheel', cancel)
            window.removeEventListener('touchmove', cancel)
            window.removeEventListener('keydown', onKeyDown)
            setTimeout(() => {
                isManualScrolling.current = false
            }, 50)
        }
        function cancel() {
            // Stop the in-flight Lenis animation, not just the tab
            // freeze: keyboard jumps are native and Lenis ignores them
            // while "smooth", so without this a Home/End pressed
            // mid-scroll is swallowed and overwritten next frame.
            cancelProgrammaticScroll()
            finish()
        }
        function onKeyDown(e: KeyboardEvent) {
            if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
                cancel()
            }
        }
        window.addEventListener('wheel', cancel, { passive: true })
        window.addEventListener('touchmove', cancel, { passive: true })
        window.addEventListener('keydown', onKeyDown)
        scrollToPosition(position, 1.2, finish)
    }

    const handleNavClick = (e: React.MouseEvent, item: typeof navItems[0]) => {
        // About Me and Experience always resolve to /journey. Only when
        // already on /journey do they smooth-scroll in place: About Me
        // to the hero's settled state, Experience to the Timeline.
        // From any other page the Link navigates normally; the old code
        // intercepted the click on home and scrolled within the home
        // page instead (About Me to #journey-section, Experience to the
        // top because #experience does not exist there).
        if (pathname === '/journey' && item.id === 'about') {
            const pin = document.getElementById('journey-hero-pin')
            if (pin && pin.offsetHeight > 0) {
                e.preventDefault()
                setActiveTab(item.id)
                smoothScrollTo(pin.getBoundingClientRect().top + window.scrollY + HERO_SETTLED_PROGRESS * (pin.offsetHeight - window.innerHeight))
            }
            return
        }
        if (pathname === '/journey' && item.id === 'experience') {
            const targetEl = document.getElementById('experience')
            if (targetEl) {
                e.preventDefault()
                setActiveTab(item.id)
                const offset = 100
                const bodyRect = document.body.getBoundingClientRect().top
                const elementRect = targetEl.getBoundingClientRect().top
                smoothScrollTo(elementRect - bodyRect - offset)
            }
            return
        }
        // Home on the home page scrolls back to the top; from anywhere
        // else the Link navigates to / and Next.js scrolls to the top.
        if (pathname === '/' && item.href === '/') {
            e.preventDefault()
            setActiveTab(item.id)
            smoothScrollTo(0)
            return
        }
        setActiveTab(item.id)
    }

    const forceDark = pathname === '/' && isHomeAnimated

    return (
        <motion.nav
            initial={{ y: -100, x: "-50%", opacity: 0 }}
            animate={{ y: 0, x: "-50%", opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="fixed top-6 left-1/2 z-50 pointer-events-none"
        >
            <div className="relative flex items-center gap-4">
                <motion.div
                    layout
                    className={`
                        relative flex items-center gap-1 backdrop-blur-2xl border p-1 rounded-full shadow-2xl pointer-events-auto overflow-hidden ring-1 transition-all duration-500
                        ${forceDark
                            ? 'bg-zinc-900/60 border-white/10 shadow-black/40 ring-white/5'
                            : 'bg-white/70 dark:bg-zinc-900/60 border-zinc-200 dark:border-white/10 dark:shadow-black/40 ring-zinc-900/5 dark:ring-white/5'}
                    `}
                >
                    <div className="flex items-center gap-1 px-1">
                        {navItems.map((item) => {
                            const isActive = activeTab === item.id
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    onClick={(e) => handleNavClick(e, item)}
                                    className={`
                                        relative px-5 py-2 rounded-full text-[14px] font-medium transition-all duration-300
                                        ${isActive
                                            ? (forceDark ? 'text-white' : 'text-zinc-900 dark:text-white')
                                            : (forceDark ? 'text-white/50 hover:text-white' : 'text-zinc-500 dark:text-white/50 hover:text-zinc-900 dark:hover:text-white')}
                                    `}
                                    suppressHydrationWarning
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="active-nav-pill"
                                            className={`absolute inset-0 z-0 ${forceDark ? 'bg-white/10' : 'bg-zinc-100 dark:bg-white/5'} rounded-full`}
                                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                        />
                                    )}
                                    <span className="relative z-10">{item.name}</span>
                                </Link>
                            )
                        })}
                    </div>

                    <div className="flex items-center gap-2 pr-1">
                        <Link
                            href="/book"
                            className={`
                                group relative px-6 py-2 rounded-full text-[14px] font-semibold transition-all duration-500 overflow-hidden
                                ${forceDark
                                    ? 'text-white bg-white/10 hover:bg-white/20 border border-white/10'
                                    : 'text-zinc-900 dark:text-white bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/20 border border-zinc-200 dark:border-white/10'}
                            `}
                            suppressHydrationWarning
                        >
                            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-white/5 blur-md" />
                            <span className="relative z-10">Book a Call</span>
                        </Link>

                        <div className="flex items-center gap-1">
                            <div className="w-[1px] h-4 bg-zinc-200 dark:bg-white/10 mx-1" />
                            <ThemeToggle forceDark={forceDark} />
                        </div>
                    </div>
                </motion.div>
            </div>
        </motion.nav>
    )
}
