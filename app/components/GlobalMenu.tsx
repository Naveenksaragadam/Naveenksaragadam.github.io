'use client'

import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import {
    Home,
    User,
    Briefcase,
    FolderKanban,
    Calendar,
    MessageSquare,
    BookOpen,
    Newspaper,
    Wrench,
    FileText,
    Link2,
    Rss,
    Heart,
    Shield,
    ScrollText,
    Cookie,
    Linkedin,
    Github,
    Mail,
    Search,
    Command,
    X,
    ArrowRight,
    ArrowUp,
    ArrowDown,
    CornerDownLeft
} from 'lucide-react'
import { useModal } from './Providers'
import { stopLenis, startLenis } from '@/lib/lenis'

interface MenuItem {
    name: string
    // No href for action items (e.g. Contact opens the modal instead of
    // navigating). A fake href like '#' breaks right-click, copy-link and
    // screen readers, so action items render as <button>, not <Link>.
    href?: string
    icon: LucideIcon
    description: string
    keywords?: string
    external?: boolean
    action?: 'contact'
}

const menuItems: { category: string; items: MenuItem[] }[] = [
    {
        category: "Pages",
        items: [
            { name: 'Home', href: '/', icon: Home, description: 'Go to homepage', keywords: 'main start' },
            { name: 'About Me', href: '/journey', icon: User, description: 'Career & Education', keywords: 'bio journey story' },
            { name: 'Experience', href: '/journey#experience', icon: Briefcase, description: 'Career timeline', keywords: 'jobs work history timeline roles' },
            { name: 'Work', href: '/work', icon: FolderKanban, description: 'Selected projects', keywords: 'projects portfolio f1 data warehouse hr dashboard' },
            { name: 'Book a Call', href: '/book#booking', icon: Calendar, description: 'Schedule a 30-minute chat', keywords: 'call schedule meeting calendly interview book' },
            { name: 'Guestbook', href: '/guestbook', icon: BookOpen, description: 'Leave a note, say hello', keywords: 'sign guest book hello note' },
            { name: 'Blog', href: '/blog', icon: Newspaper, description: 'Thoughts, stories, and ideas', keywords: 'writing articles posts' },
            { name: 'Uses', href: '/uses', icon: Wrench, description: 'Tools and setup', keywords: 'tools gear stack setup equipment' },
            { name: 'Resume', href: '/resume.pdf', icon: FileText, description: 'Download the PDF resume', keywords: 'cv download pdf resume' },
        ]
    },
    {
        category: "More",
        items: [
            { name: 'Links', href: '/links', icon: Link2, description: 'Everywhere to find me', keywords: 'social profiles all links' },
            { name: 'RSS', href: '/rss', icon: Rss, description: 'Subscribe to updates', keywords: 'feed subscribe rss' },
            { name: 'Attributions', href: '/attributions', icon: Heart, description: 'Credits and thanks', keywords: 'credits thanks libraries' },
            { name: 'Privacy', href: '/privacy', icon: Shield, description: 'Privacy policy', keywords: 'policy data privacy' },
            { name: 'Terms', href: '/terms', icon: ScrollText, description: 'Terms of use', keywords: 'legal terms conditions' },
            { name: 'Cookie Policy', href: '/cookies', icon: Cookie, description: 'How cookies are used', keywords: 'cookies consent policy' },
        ]
    },
    {
        category: "Connect",
        items: [
            { name: 'Contact', icon: MessageSquare, description: 'Get in touch', keywords: 'message form get in touch email me', action: 'contact' },
            { name: 'LinkedIn', href: 'https://www.linkedin.com/in/naveens0519', icon: Linkedin, description: 'Professional network', keywords: 'linkedin professional network', external: true },
            { name: 'GitHub', href: 'https://github.com/Naveenksaragadam', icon: Github, description: 'Code repositories', keywords: 'github code repos', external: true },
            { name: 'Email', href: 'mailto:naveens0519@gmail.com', icon: Mail, description: 'Direct contact', keywords: 'mail email direct', external: true },
        ]
    }
]

function getSafeHref(href: string): string {
    const trimmed = href.trim()
    // Explicitly allow only safe protocols
    if (trimmed.startsWith('/') ||
        trimmed.startsWith('https://') ||
        trimmed.startsWith('http://') ||
        trimmed.startsWith('mailto:')) {
        return trimmed
    }
    return '#'
}

export default function GlobalMenu() {
    const [isOpen, setIsOpen] = useState(false)
    const { setIsContactModalOpen } = useModal()
    const [query, setQuery] = useState('')
    const [activeIndex, setActiveIndex] = useState(-1)
    const triggerRef = useRef<HTMLButtonElement>(null)
    const dialogRef = useRef<HTMLDivElement>(null)
    const itemRefs = useRef<(HTMLElement | null)[]>([])
    const isOpenRef = useRef(isOpen)

    // Mirror for the window keydown listener below, which is registered
    // once and cannot see fresh state.
    useEffect(() => {
        isOpenRef.current = isOpen
    }, [isOpen])

    // The one way the menu closes: clears the search and returns focus
    // to the trigger. (Done here, not in an effect, so reopening never
    // shows a stale filter.)
    const closeMenu = useCallback(() => {
        setIsOpen(false)
        setQuery('')
        setActiveIndex(-1)
        triggerRef.current?.focus()
    }, [])

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                if (isOpenRef.current) {
                    closeMenu()
                } else {
                    setIsOpen(true)
                }
            }
            if (e.key === 'Escape' && isOpenRef.current) {
                closeMenu()
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [closeMenu])

    // Lock page scroll when open — and stop Lenis, which is the part the
    // old body-overflow lock missed. Lenis drives window wheel/touch
    // scrolling itself, so overflow:hidden on the body never stopped the
    // page behind the menu. Previous overflow values are restored on
    // close instead of being wiped to 'unset'.
    useEffect(() => {
        if (!isOpen) return
        const prevBody = document.body.style.overflow
        const prevHtml = document.documentElement.style.overflow
        document.body.style.overflow = 'hidden'
        document.documentElement.style.overflow = 'hidden'
        stopLenis()
        return () => {
            document.body.style.overflow = prevBody
            document.documentElement.style.overflow = prevHtml
            startLenis()
        }
    }, [isOpen])

    // Filter Items (name, description and keywords, so "call" finds
    // Book a Call and "cv" finds the Resume).
    const filteredGroups = useMemo(() => {
        const q = query.toLowerCase().trim()
        if (!q) return menuItems
        return menuItems.map(group => ({
            ...group,
            items: group.items.filter(item =>
                item.name.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q) ||
                (item.keywords ?? '').toLowerCase().includes(q)
            )
        })).filter(group => group.items.length > 0)
    }, [query])

    // Flat list in display order, for ArrowUp / ArrowDown / Enter.
    const flatItems = useMemo(
        () => filteredGroups.flatMap(group => group.items),
        [filteredGroups]
    )

    // A new query resets the highlight; the list is rebuilt from it.
    // (Reset in the change handler, not an effect.)
    const handleQueryChange = (value: string) => {
        setQuery(value)
        setActiveIndex(-1)
    }

    // Keep the highlighted row visible inside the scrollable list.
    useEffect(() => {
        if (activeIndex >= 0) {
            itemRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' })
        }
    }, [activeIndex])

    const closeAndActivate = (item: MenuItem) => {
        closeMenu()
        if (item.action === 'contact') {
            setIsContactModalOpen(true)
        }
    }

    const handleInputKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault()
            setActiveIndex(i => (flatItems.length === 0 ? -1 : Math.min(i + 1, flatItems.length - 1)))
        } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setActiveIndex(i => (flatItems.length === 0 ? -1 : Math.max(i - 1, 0)))
        } else if (e.key === 'Enter') {
            const item = flatItems[activeIndex >= 0 ? activeIndex : 0]
            if (item) {
                e.preventDefault()
                // Reuse the row's own click handler (Link navigation or the
                // Contact button) instead of re-implementing navigation.
                itemRefs.current[activeIndex >= 0 ? activeIndex : 0]?.click()
            }
        }
    }

    // Keep Tab inside the dialog while it is open.
    const handleDialogKeyDown = (e: React.KeyboardEvent) => {
        if (e.key !== 'Tab' || !dialogRef.current) return
        const focusables = Array.from(
            dialogRef.current.querySelectorAll<HTMLElement>(
                'input, button, a[href], [tabindex]:not([tabindex="-1"])'
            )
        ).filter(el => !el.hasAttribute('disabled') && el.offsetParent !== null)
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault()
            last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault()
            first.focus()
        }
    }

    // Shared row styling. The accent is the site's blue -> cyan (hero
    // neon, tiles), not the old orange/red, which belonged to no other
    // part of the site.
    const rowClass = (isActive: boolean) =>
        `group flex w-full items-center justify-between px-3 py-3 rounded-xl transition-colors cursor-pointer text-left ${isActive
            ? 'bg-zinc-100 dark:bg-white/10'
            : 'hover:bg-zinc-100 dark:hover:bg-white/5'
        }`

    const renderItem = (item: MenuItem, flatIndex: number) => {
        const isActive = flatIndex === activeIndex
        const inner = (
            <>
                <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 flex items-center justify-center text-zinc-500 dark:text-white/60 transition-colors ${isActive
                        ? 'text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/30'
                        : 'group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:border-blue-200 dark:group-hover:border-blue-500/30'
                    }`}>
                        <item.icon className="w-5 h-5" />
                    </div>
                    <div>
                        <div className={`font-medium transition-all ${isActive
                            ? 'text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500 dark:from-blue-400 dark:to-cyan-400'
                            : 'text-zinc-900 dark:text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-cyan-500 dark:group-hover:from-blue-400 dark:group-hover:to-cyan-400'
                        }`}>
                            {item.name}
                        </div>
                        <div className="text-zinc-500 dark:text-white/40 text-sm">
                            {item.description}
                        </div>
                    </div>
                </div>
                <ArrowRight className={`w-4 h-4 transition-all ${isActive
                    ? 'text-zinc-600 dark:text-white/60 opacity-100 translate-x-0'
                    : 'text-zinc-400 dark:text-white/20 group-hover:text-zinc-600 dark:group-hover:text-white/60 -translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0'
                }`} />
            </>
        )

        if (item.action === 'contact') {
            return (
                <button
                    key={item.name}
                    type="button"
                    ref={el => { itemRefs.current[flatIndex] = el }}
                    onClick={() => closeAndActivate(item)}
                    onMouseEnter={() => setActiveIndex(flatIndex)}
                    className={rowClass(isActive)}
                >
                    {inner}
                </button>
            )
        }

        return (
            <Link
                key={item.name}
                href={getSafeHref(item.href ?? '#')}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                ref={el => { itemRefs.current[flatIndex] = el }}
                onClick={() => closeAndActivate(item)}
                onMouseEnter={() => setActiveIndex(flatIndex)}
                className={rowClass(isActive)}
            >
                {inner}
            </Link>
        )
    }

    return (
        <>
            {/* Trigger Button — unchanged: same Command icon, size and spot. */}
            <motion.button
                ref={triggerRef}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                onClick={() => setIsOpen(true)}
                className="fixed top-8 right-8 z-50 w-[51.4px] h-[51.4px] md:w-[68.5px] md:h-[68.5px] flex items-center justify-center group"
                aria-label="Open Menu"
                aria-expanded={isOpen}
                aria-haspopup="dialog"
            >
                <div className="relative w-10 h-10 md:w-14 md:h-14 bg-white/80 dark:bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-zinc-200 dark:border-white/20 group-hover:bg-zinc-100 dark:group-hover:bg-white/20 transition-all duration-300 shadow-lg">
                    <Command className="w-5 h-5 md:w-6 md:h-6 text-zinc-900 dark:text-white" />
                </div>
            </motion.button>

            {/* Modal Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[70] flex items-start justify-center pt-[15vh] px-4">
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => closeMenu()}
                            className="absolute inset-0 bg-zinc-100/80 dark:bg-black/60 backdrop-blur-sm"
                        />

                        {/* Modal */}
                        <motion.div
                            ref={dialogRef}
                            onKeyDown={handleDialogKeyDown}
                            initial={{ opacity: 0, scale: 0.95, y: -20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -20 }}
                            transition={{ duration: 0.2 }}
                            className="relative w-full max-w-2xl bg-white dark:bg-[#0a0a0a] border border-zinc-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[70vh] transition-colors duration-300"
                            role="dialog"
                            aria-modal="true"
                            aria-label="Site menu"
                        >
                            {/* Header / Search */}
                            <div className="flex items-center px-4 py-4 border-b border-zinc-200 dark:border-white/10 shrink-0">
                                <Search className="w-5 h-5 text-zinc-400 dark:text-white/40 mr-3" />
                                <input
                                    autoFocus
                                    type="text"
                                    placeholder="Type a command or search..."
                                    value={query}
                                    onChange={(e) => handleQueryChange(e.target.value)}
                                    onKeyDown={handleInputKeyDown}
                                    className="flex-1 bg-transparent text-lg text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-white/20 outline-none"
                                    aria-label="Search navigation items"
                                />
                                <div className="flex items-center gap-2">
                                    <span className="hidden md:flex items-center gap-1 px-2 py-1 rounded bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-xs text-zinc-500 dark:text-white/40 font-mono">
                                        <span className="text-[10px]">ESC</span>
                                    </span>
                                    <button
                                        onClick={() => closeMenu()}
                                        className="p-1 hover:bg-zinc-100 dark:hover:bg-white/10 rounded-md transition-colors"
                                        aria-label="Close Menu"
                                    >
                                        <X className="w-5 h-5 text-zinc-500 dark:text-white/40" />
                                    </button>
                                </div>
                            </div>

                            {/* Content — data-lenis-prevent lets this list scroll
                                natively: without it Lenis captures wheel/touch
                                here and scrolls the page behind instead.
                                overscroll-contain stops the scroll chaining
                                to the page once the list hits its end. */}
                            <div
                                data-lenis-prevent
                                className="overflow-y-auto overscroll-contain touch-pan-y p-2 scrollbar-hide"
                            >
                                {filteredGroups.length === 0 ? (
                                    <div className="py-12 text-center text-zinc-400 dark:text-white/30 text-sm">
                                        No results found.
                                    </div>
                                ) : (
                                    <div className="space-y-6 p-2">
                                        {filteredGroups.map((group) => {
                                            let flatIndex = -1
                                            return (
                                                <div key={group.category}>
                                                    <h3 className="px-3 text-xs font-semibold text-zinc-500 dark:text-white/30 uppercase tracking-wider mb-2">
                                                        {group.category}
                                                    </h3>
                                                    <div className="space-y-1">
                                                        {group.items.map((item) => {
                                                            flatIndex = flatItems.indexOf(item)
                                                            return renderItem(item, flatIndex)
                                                        })}
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="px-4 py-3 bg-zinc-50 dark:bg-white/5 border-t border-zinc-200 dark:border-white/10 flex items-center justify-between text-[10px] text-zinc-500 dark:text-white/30 uppercase tracking-wider shrink-0 transition-colors duration-300">
                                <div>Navigation</div>
                                <div className="flex items-center gap-4">
                                    <span className="flex items-center gap-1">
                                        <ArrowUp className="w-3 h-3" />
                                        <ArrowDown className="w-3 h-3" />
                                        Navigate
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <CornerDownLeft className="w-3 h-3" /> Select
                                    </span>
                                    <span className="hidden md:flex items-center gap-1">
                                        <Command className="w-3 h-3" /> + K to open
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    )
}
