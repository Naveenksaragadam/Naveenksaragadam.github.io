import { NextRequest, NextResponse } from 'next/server'

const USERNAME = 'Naveenksaragadam'
const GITHUB_TOKEN = process.env.GITHUB_TOKEN

async function fetchWithAuth(url: string, options: RequestInit = {}) {
    const headers = new Headers({
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'Naveenksaragadam-Portfolio',
        ...options.headers,
    })
    if (GITHUB_TOKEN) {
        headers.set('Authorization', `Bearer ${GITHUB_TOKEN}`)
    }
    return fetch(url, { ...options, headers, next: { revalidate: 3600 } })
}

// Retry with backoff (2 retries: 500ms, then 1000ms) for single-shot
// fetches that have no other fallback. The contributions fetch already
// falls back GraphQL -> public page -> REST events; the profile fetch
// had nothing, so a transient GitHub blip blanked the stats.
async function fetchWithRetry(url: string, options: RequestInit = {}, retries = 2): Promise<Response> {
    let lastError: unknown = new Error('GitHub fetch failed')
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const res = await fetchWithAuth(url, options)
            if (res.ok) return res
            lastError = new Error(`GitHub fetch failed: ${res.status}`)
        } catch (e) {
            lastError = e
        }
        if (attempt < retries) {
            await new Promise((r) => setTimeout(r, 500 * (attempt + 1)))
        }
    }
    throw lastError
}

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams
    const action = searchParams.get('action')

    try {
        if (action === 'user') {
            const response = await fetchWithRetry(`https://api.github.com/users/${USERNAME}`)
            if (!response.ok) throw new Error('Failed to fetch user')
            const data = await response.json()
            return NextResponse.json({
                public_repos: data.public_repos || 0,
                created_at: data.created_at,
            })
        }

        if (action === 'contributions') {
            const from = searchParams.get('from')
            const to = searchParams.get('to')

            // Use GitHub GraphQL API (requires token for higher rate limits)
            return await fetchGraphQLContributions(from, to)
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    } catch (error) {
        console.error('GitHub API error:', error)
        return NextResponse.json({ error: 'Failed to fetch GitHub data' }, { status: 500 })
    }
}

async function fetchGraphQLContributions(from?: string | null, to?: string | null) {
    // Without a token there is no REST contributions calendar endpoint:
    // the events API only covers ~90 days, so it renders an empty heatmap.
    // GitHub's public contributions page needs no auth and carries the
    // real per-day calendar, so use it as the no-token path.
    if (!GITHUB_TOKEN) {
        return await fetchContributionsPage(from, to)
    }

    const query = `
        query($username: String!, $from: DateTime, $to: DateTime) {
            user(login: $username) {
                createdAt
                contributionsCollection(from: $from, to: $to) {
                    contributionCalendar {
                        weeks {
                            contributionDays {
                                date
                                contributionCount
                                contributionLevel
                            }
                        }
                    }
                }
            }
        }
    `

    const variables: { username: string; from?: string; to?: string } = { username: USERNAME }
    // GitHub's GraphQL API expects DateTime values, not date-only strings.
    if (from) variables.from = `${from}T00:00:00Z`
    if (to) variables.to = `${to}T23:59:59Z`

    const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${GITHUB_TOKEN}`,
            'Content-Type': 'application/json',
            'User-Agent': 'Naveenksaragadam-Portfolio',
        },
        body: JSON.stringify({ query, variables }),
        next: { revalidate: 3600 },
    })

    if (!response.ok) {
        // Fallback to the public contributions page, then REST events
        return await fetchContributionsPage(from, to).catch(() => fetchRESTContributions(from, to))
    }

    const result = await response.json()
    if (result.errors) {
        // Fallback to the public contributions page, then REST events
        return await fetchContributionsPage(from, to).catch(() => fetchRESTContributions(from, to))
    }

    const levelMap: Record<string, number> = {
        NONE: 0,
        FIRST_QUARTILE: 1,
        SECOND_QUARTILE: 2,
        THIRD_QUARTILE: 3,
        FOURTH_QUARTILE: 4,
    }

    const weeks = result.data.user.contributionsCollection.contributionCalendar.weeks.map((week: any) =>
        week.contributionDays.map((day: any) => ({
            date: day.date,
            // Keep this response aligned with the client-side contribution model.
            contributionCount: day.contributionCount,
            contributionLevel: day.contributionLevel,
            count: day.contributionCount,
            level: levelMap[day.contributionLevel] ?? 0,
        }))
    )

    const lifetimeTotal = await fetchLifetimeContributionTotal(
        new Date(result.data.user.createdAt).getUTCFullYear()
    )

    return NextResponse.json({
        contributions: weeks,
        lifetimeTotal,
    })
}

async function fetchLifetimeContributionTotal(startYear: number) {
    const currentYear = new Date().getUTCFullYear()
    const years = Array.from(
        { length: Math.max(0, currentYear - startYear + 1) },
        (_, index) => startYear + index
    )

    if (years.length === 0) return null

    // A contribution calendar is range-based. Its undocumented-looking default
    // range is roughly one year, so a no-date query is not a lifetime total.
    // Querying each calendar year gives the actual all-time count in one request.
    const yearlyFields = years.map(year => `
        year${year}: contributionsCollection(
            from: "${year}-01-01T00:00:00Z"
            to: "${year}-12-31T23:59:59Z"
        ) {
            contributionCalendar { totalContributions }
        }
    `).join('\n')

    const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${GITHUB_TOKEN}`,
            'Content-Type': 'application/json',
            'User-Agent': 'Naveenksaragadam-Portfolio',
        },
        body: JSON.stringify({
            query: `query($username: String!) { user(login: $username) { ${yearlyFields} } }`,
            variables: { username: USERNAME },
        }),
        next: { revalidate: 3600 },
    })

    if (!response.ok) return null

    const result = await response.json()
    if (result.errors || !result.data?.user) return null

    return years.reduce(
        (total, year) => total + (result.data.user[`year${year}`]?.contributionCalendar?.totalContributions ?? 0),
        0
    )
}

const CONTRIBUTION_LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'] as const

async function fetchContributionsPage(from?: string | null, to?: string | null) {
    // GitHub's public contributions page (no auth needed) renders one
    // <td> per day with data-date + GitHub's own data-level (0-4), and a
    // sibling <tool-tip> carrying the exact count ("12 contributions on
    // December 14th." / "No contributions on ..."). Parse both; a day
    // with no count tooltip has 0 contributions. Use GitHub's level
    // directly — no invented count-to-level mapping.
    const response = await fetch(`https://github.com/users/${USERNAME}/contributions`, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
            'Accept': 'text/html',
        },
        next: { revalidate: 3600 },
    })

    if (!response.ok) {
        throw new Error(`Failed to fetch contributions page: ${response.status}`)
    }

    const html = await response.text()

    const days: { date: string; count: number; level: number }[] = []
    const dayRegex = /<td[^>]*data-date="([^"]+)" id="(contribution-day-component-[^"]+)" data-level="(\d+)"/g
    const tipRegex = /<tool-tip[^>]*for="(contribution-day-component-[^"]+)"[^>]*>(\d+) contributions? on/g
    const counts = new Map<string, number>()
    for (const match of html.matchAll(tipRegex)) {
        counts.set(match[1], parseInt(match[2], 10))
    }
    for (const match of html.matchAll(dayRegex)) {
        const [, date, id, levelStr] = match
        if (from && date < from) continue
        if (to && date > to) continue
        const level = Math.min(4, Math.max(0, parseInt(levelStr, 10) || 0))
        const count = counts.get(id) ?? 0
        days.push({ date, count, level })
    }

    if (days.length === 0) {
        throw new Error('No contribution days parsed from contributions page')
    }

    // The page's table is row-major (all Sundays, then all Mondays, ...),
    // so sort chronologically before grouping into weeks.
    days.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))

    // Group into Sunday-start weeks, same shape as the other fetchers.
    const weeks: any[][] = []
    let currentWeek: any[] = []
    for (const day of days) {
        const entry = {
            date: day.date,
            contributionCount: day.count,
            contributionLevel: CONTRIBUTION_LEVELS[day.level],
            count: day.count,
            level: day.level,
        }
        if (currentWeek.length === 0 || new Date(day.date).getDay() !== 0) {
            currentWeek.push(entry)
        } else {
            weeks.push(currentWeek)
            currentWeek = [entry]
        }
    }
    if (currentWeek.length > 0) weeks.push(currentWeek)

    // No token, no lifetime total: return null, never a fabricated number.
    return NextResponse.json({ contributions: weeks, lifetimeTotal: null })
}

async function fetchRESTContributions(from?: string | null, to?: string | null) {
    // Fetch user events to get contribution data
    // Note: REST API doesn't have a direct contributions calendar endpoint
    // We'll use the events API as a fallback
    const response = await fetchWithAuth(`https://api.github.com/users/${USERNAME}/events/public?per_page=100`)

    if (!response.ok) {
        throw new Error('Failed to fetch events')
    }

    const events = await response.json()

    // Build contribution days from events
    const contributionsMap = new Map<string, { count: number; level: string }>()

    events.forEach((event: any) => {
        if (event.created_at) {
            const date = event.created_at.split('T')[0]
            if (from && date < from) return
            if (to && date > to) return

            const existing = contributionsMap.get(date) || { count: 0, level: 'NONE' }
            existing.count += 1
            contributionsMap.set(date, existing)
        }
    })

    // Convert to weeks format
    const weeks: any[][] = []
    let currentWeek: any[] = []

    const today = new Date()
    const startDate = from ? new Date(from) : new Date(today)
    startDate.setDate(startDate.getDate() - 365)

    for (let d = new Date(startDate); d <= today; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0]
        const dayData = contributionsMap.get(dateStr) || { count: 0, level: 'NONE' }

        // Estimate level based on count
        let level = 0
        if (dayData.count > 0) level = 1
        if (dayData.count > 3) level = 2
        if (dayData.count > 6) level = 3
        if (dayData.count > 10) level = 4

        if (currentWeek.length === 0 || d.getDay() !== 0) {
            currentWeek.push({
                date: dateStr,
                contributionCount: dayData.count,
                contributionLevel: ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'][level],
                count: dayData.count,
                level,
            })
        } else {
            weeks.push(currentWeek)
            currentWeek = [{
                date: dateStr,
                contributionCount: dayData.count,
                contributionLevel: ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'][level],
                count: dayData.count,
                level,
            }]
        }
    }
    if (currentWeek.length > 0) weeks.push(currentWeek)

    return NextResponse.json({ contributions: weeks, lifetimeTotal: null })
}
