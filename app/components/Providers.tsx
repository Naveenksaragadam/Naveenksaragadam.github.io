'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import { ThemeProvider, useTheme } from 'next-themes'
import { MotionConfig } from 'framer-motion'

// Follows the Mac's theme automatically: when the OS theme actually
// changes, hand control back to the system theme, so the site switches
// with the Mac without the user doing anything. It deliberately does
// NOTHING on mount — the old version forced 'system' on every mount
// and wiped the manual toggle. A manual toggle still sticks until the
// Mac theme changes, which then wins.
function SystemThemeSync() {
    const { setTheme } = useTheme()
    useEffect(() => {
        const mq = window.matchMedia('(prefers-color-scheme: dark)')
        const onChange = () => setTheme('system')
        mq.addEventListener('change', onChange)
        return () => mq.removeEventListener('change', onChange)
    }, [setTheme])
    return null
}

interface GitHubStats {
    publicRepos: number
    // null when the lifetime total is unknown (no token): the UI must
    // omit it rather than render a fake 0.
    totalContributions: number | null
    lastYearContributions: number
    currentStreak: number
    longestStreak: number
}

interface ContributionDay {
    date: string
    count: number
    level: number
}

interface GitHubContextType {
    stats: GitHubStats
    contributions: ContributionDay[][]
    loading: boolean
    error: boolean
}

const GitHubContext = createContext<GitHubContextType>({
    stats: { publicRepos: 0, totalContributions: null, lastYearContributions: 0, currentStreak: 0, longestStreak: 0 },
    contributions: [],
    loading: true,
    error: false,
})

export const useGitHub = () => useContext(GitHubContext)

const LoadingContext = createContext<{
    isLoading: boolean
    setIsLoading: (value: boolean) => void
    loadingProgress: number
    setLoadingProgress: (value: number) => void
}>({
    isLoading: true,
    setIsLoading: () => { },
    loadingProgress: 0,
    setLoadingProgress: () => { },
})

export const useLoading = () => useContext(LoadingContext)

const ModalContext = createContext<{
    isContactModalOpen: boolean
    setIsContactModalOpen: (value: boolean) => void
}>({
    isContactModalOpen: false,
    setIsContactModalOpen: () => { },
})

export const useModal = () => useContext(ModalContext)


// Helper to calculate streaks
const calculateStreaks = (allDays: any[]) => {
    // Sort by date descending (newest first)
    const sortedDays = [...allDays].sort((a: any, b: any) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    let currentStreak = 0;
    let longestStreak = 0;

    // Calculate Current Streak
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    const sortedAsc = [...sortedDays].reverse(); // Oldest to Newest

    let tempStreak = 0;
    sortedAsc.forEach(day => {
        if (day.contributionCount > 0) {
            tempStreak++;
        } else {
            if (tempStreak > longestStreak) longestStreak = tempStreak;
            tempStreak = 0;
        }
    });
    if (tempStreak > longestStreak) longestStreak = tempStreak;

    // Current Streak implementation
    let i = 0;
    while (i < sortedDays.length && new Date(sortedDays[i].date) > new Date()) {
        i++;
    }

    const latest = sortedDays[i];
    const secondLatest = sortedDays[i + 1];

    let activeIndex = -1;

    if (latest && latest.date === today && latest.contributionCount > 0) {
        activeIndex = i;
    } else if (latest && latest.date === today && latest.contributionCount === 0) {
        if (secondLatest && secondLatest.date === yesterday && secondLatest.contributionCount > 0) {
            activeIndex = i + 1;
        }
    } else if (latest && latest.date === yesterday && latest.contributionCount > 0) {
        activeIndex = i;
    }

    if (activeIndex !== -1) {
        for (let j = activeIndex; j < sortedDays.length; j++) {
            if (sortedDays[j].contributionCount > 0) {
                currentStreak++;
            } else {
                break;
            }
        }
    }

    return { currentStreak, longestStreak };
}

export function Providers({ children }: { children: React.ReactNode }) {
    const [isLoading, setIsLoading] = useState(true)
    const [stats, setStats] = useState<GitHubStats>({
        publicRepos: 0,
        totalContributions: null,
        lastYearContributions: 0,
        currentStreak: 0,
        longestStreak: 0
    })
    const [contributions, setContributions] = useState<ContributionDay[][]>([])
    const [ghLoading, setGhLoading] = useState(true)
    const [ghError, setGhError] = useState(false)
    const [isContactModalOpen, setIsContactModalOpen] = useState(false)

    const username = 'Naveenksaragadam'

    useEffect(() => {
        // Removed sessionStorage check to ensure we always wait for 3D assets to load
        // otherwise users see blank canvas on refresh.

        const fetchGitHubData = async () => {
            setGhLoading(true)
            setGhError(false)

            // A hung GitHub call used to leave the graph spinning; 10s is
            // plenty for a cached API route.
            const fetchWithTimeout = async (url: string, ms = 10000) => {
                const controller = new AbortController()
                const timer = setTimeout(() => controller.abort(), ms)
                try {
                    return await fetch(url, { signal: controller.signal })
                } finally {
                    clearTimeout(timer)
                }
            }

            // Last-good copy, so a GitHub outage shows yesterday's graph
            // instead of an error or a fake all-zero year. 24h max age.
            const CACHE_KEY = 'gh-contrib-cache-v1'
            const readCache = () => {
                try {
                    const raw = localStorage.getItem(CACHE_KEY)
                    if (!raw) return null
                    const parsed = JSON.parse(raw)
                    if (Date.now() - parsed.ts > 24 * 60 * 60 * 1000) return null
                    return parsed as { weeks: ContributionDay[][]; stats: GitHubStats }
                } catch {
                    return null
                }
            }

            try {
                // 1. Fetch User Profile via API route
                const userResponse = await fetchWithTimeout('/api/github?action=user')
                let startYear = 2018;
                let publicRepos = 0;

                if (userResponse.ok) {
                    const userData = await userResponse.json()
                    publicRepos = userData.public_repos || 0
                    if (userData.created_at) {
                        startYear = new Date(userData.created_at).getFullYear()
                    }
                }

                // 2. Fetch all contributions in one request (last 365 days).
                // One retry: a single failed fetch used to silently render a
                // whole year of zeros, which looks like no activity at all.
                const today = new Date();
                const oneYearAgo = new Date(today);
                oneYearAgo.setDate(oneYearAgo.getDate() - 365);
                const from = oneYearAgo.toISOString().split('T')[0];
                const to = today.toISOString().split('T')[0];

                let contribResponse: Response | null = null
                for (let attempt = 0; attempt < 2; attempt++) {
                    try {
                        const res = await fetchWithTimeout(`/api/github?action=contributions&from=${from}&to=${to}`)
                        if (res.ok) {
                            contribResponse = res
                            break
                        }
                    } catch {
                        // Retry once, then fall through to the error path.
                    }
                }
                if (!contribResponse?.ok) {
                    throw new Error('GitHub contributions fetch failed')
                }

                let allDays: any[] = [];
                let lifetimeTotal: number | null = null;

                if (contribResponse.ok) {
                    const contribData = await contribResponse.json()
                    if (contribData.contributions) {
                        contribData.contributions.forEach((week: any[]) => {
                            week.forEach((day: any) => {
                                if (day.date) {
                                    allDays.push(day);
                                }
                            })
                        })
                    }
                    if (typeof contribData.lifetimeTotal === 'number') {
                        lifetimeTotal = contribData.lifetimeTotal
                    }
                }

                // Also fetch lifetime stats from user profile if available
                // For now use the data we got

                const uniqueDaysMap = new Map();
                allDays.forEach(day => uniqueDaysMap.set(day.date, day));
                const uniqueDays = Array.from(uniqueDaysMap.values());

                // 3. Calculate Stats
                const { currentStreak, longestStreak } = calculateStreaks(uniqueDays);

                // 4. Strict 365 Days ending Today
                const daysToGenerate = 365;
                const finalLastYearDays: any[] = [];

                for (let i = daysToGenerate - 1; i >= 0; i--) {
                    const d = new Date(today);
                    d.setDate(d.getDate() - i);
                    const dateStr = d.toISOString().split('T')[0];

                    const existingDay = uniqueDaysMap.get(dateStr);
                    if (existingDay) {
                        finalLastYearDays.push(existingDay);
                    } else {
                        finalLastYearDays.push({
                            date: dateStr,
                            contributionCount: 0,
                            contributionLevel: 'NONE'
                        });
                    }
                }

                const lastYearTotal = finalLastYearDays.reduce((acc, d) => acc + (d.contributionCount || 0), 0);

                const levelMap: Record<string, number> = {
                    'NONE': 0, 'FIRST_QUARTILE': 1, 'SECOND_QUARTILE': 2,
                    'THIRD_QUARTILE': 3, 'FOURTH_QUARTILE': 4
                }

                const weeks: ContributionDay[][] = [];
                let currentWeek: ContributionDay[] = [];

                finalLastYearDays.forEach((day: any) => {
                    const dateObj = new Date(day.date);
                    const level = levelMap[day.contributionLevel] ?? 0;

                    if (currentWeek.length === 0 || dateObj.getDay() !== 0) {
                        currentWeek.push({
                            date: day.date,
                            count: day.contributionCount || 0,
                            level
                        });
                    } else {
                        weeks.push(currentWeek);
                        currentWeek = [{
                            date: day.date,
                            count: day.contributionCount || 0,
                            level
                        }];
                    }
                });
                if (currentWeek.length > 0) weeks.push(currentWeek);

                setContributions(weeks);
                setStats({
                    publicRepos,
                    // GitHub's GraphQL total spans the account's full history.
                    // Do not substitute the last-year total, and do not render
                    // 0 when the lifetime total is unknown (null).
                    totalContributions: lifetimeTotal,
                    lastYearContributions: lastYearTotal,
                    currentStreak,
                    longestStreak
                });

                // Save the good copy for the next outage.
                try {
                    localStorage.setItem(CACHE_KEY, JSON.stringify({
                        weeks,
                        stats: {
                            publicRepos,
                            totalContributions: lifetimeTotal,
                            lastYearContributions: lastYearTotal,
                            currentStreak,
                            longestStreak,
                        },
                        ts: Date.now(),
                    }))
                } catch {
                    // Storage full or blocked — the live data already rendered.
                }

            } catch (err) {
                console.error('Error fetching GitHub data:', err)
                const cached = readCache()
                if (cached) {
                    setContributions(cached.weeks)
                    setStats(cached.stats)
                } else {
                    setGhError(true)
                }
            } finally {
                setGhLoading(false)
            }
        }

        fetchGitHubData()
    }, [])

    const [loadingProgress, setLoadingProgress] = useState(0)

    const handleSetIsLoading = (value: boolean) => {
        setIsLoading(value)
    }

    return (
        <LoadingContext.Provider value={{
            isLoading,
            setIsLoading: handleSetIsLoading,
            loadingProgress,
            setLoadingProgress
        }}>
            <GitHubContext.Provider value={{ stats, contributions, loading: ghLoading, error: ghError }}>
                <ModalContext.Provider value={{ isContactModalOpen, setIsContactModalOpen }}>
                    <ThemeProvider
                        attribute="class"
                        defaultTheme="system"
                        enableSystem={true}
                        enableColorScheme={true}
                        storageKey="theme-preference-v2"
                    >
                        <SystemThemeSync />
                        {/* Reduced-motion users get content instantly, without
                            the travel: previously only Lenis honoured the
                            preference, framer-motion animations did not. */}
                        <MotionConfig reducedMotion="user">
                            {children}
                        </MotionConfig>
                    </ThemeProvider>
                </ModalContext.Provider>
            </GitHubContext.Provider>
        </LoadingContext.Provider>
    )
}
