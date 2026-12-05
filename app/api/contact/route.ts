import { NextResponse } from "next/server"
import { Resend } from "resend"

export const runtime = "nodejs"

// POST /api/contact — sends a visitor's message to Naveen via Resend.
// Env vars (set in Vercel and in .env.local for local testing, never committed):
//   RESEND_API_KEY — a Resend API key (starts with re_), from resend.com/api-keys
//   TURNSTILE_SECRET_KEY — Cloudflare Turnstile secret key, from the
//     Turnstile dashboard (dash.cloudflare.com). Verifies the Turnstile
//     token the form sends. If it is missing, verification is skipped
//     (graceful fallback, same pattern as the Resend key).
// The sender is Resend's test address onboarding@resend.dev, which can only
// deliver to the Resend account's own email — that is Naveen's
// naveens0519@gmail.com, so it fits this form (every message goes to him).
// To send from his own domain later, verify it in Resend and change FROM.
// If the key is missing the route answers 503 and the modal falls back to
// opening Gmail compose in a new tab with the message pre-filled.
// Name, email and message are required; phone (with country code) is optional.
const FROM = "Naveen's Portfolio <onboarding@resend.dev>"
const TO = "naveens0519@gmail.com"

// Rate limit: max 5 messages per IP per 10 minutes, to keep the form
// from being abused for spam. In-memory only, so it resets when the
// serverless function cold-starts; Resend's own daily limit (100/day on
// the free tier) is the backstop. Messages are sent as plain text, never
// stored in a database, and never logged.
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX = 5
const rateLimitHits = new Map<string, number[]>()

function getClientIp(req: Request): string {
    // X-Forwarded-For is a chain: client, proxy1, proxy2, ... The client
    // can spoof every hop except the last one, which the trusted proxy
    // (Vercel's edge) appends when the request reaches it. Take the last
    // hop, not the first, so a spoofed first entry cannot fake the IP.
    const forwarded = req.headers.get("x-forwarded-for")
    if (forwarded) {
        const hops = forwarded.split(",").map((h) => h.trim()).filter(Boolean)
        if (hops.length > 0) return hops[hops.length - 1]
    }
    return req.headers.get("x-real-ip") ?? "unknown"
}

function isRateLimited(ip: string): boolean {
    const now = Date.now()
    // Evict entries whose hits are all older than the window, so the map
    // does not grow forever across requests on a warm serverless instance.
    for (const [key, times] of rateLimitHits) {
        const fresh = times.filter((t) => now - t < RATE_LIMIT_WINDOW_MS)
        if (fresh.length === 0) rateLimitHits.delete(key)
        else rateLimitHits.set(key, fresh)
    }
    const hits = (rateLimitHits.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS)
    if (hits.length >= RATE_LIMIT_MAX) {
        rateLimitHits.set(ip, hits)
        return true
    }
    hits.push(now)
    rateLimitHits.set(ip, hits)
    return false
}

export async function POST(req: Request) {
    const ip = getClientIp(req)
    if (isRateLimited(ip)) {
        return NextResponse.json(
            { ok: false, error: "Too many messages. Please wait a bit and try again." },
            { status: 429 }
        )
    }

    let body: unknown
    try {
        body = await req.json()
    } catch {
        return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 })
    }

    const data = body as { name?: unknown; email?: unknown; phone?: unknown; message?: unknown; website?: unknown; turnstileToken?: unknown }
    const website = typeof data.website === "string" ? data.website.trim() : ""

    // Honeypot: a hidden "website" field real visitors never see or fill.
    // Bots that auto-fill every field trip it; reject the submission.
    // Checked before the API key so bots are rejected even when email
    // sending is not configured.
    if (website) {
        return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 })
    }

    // Turnstile: verify the token the form's widget generated. Only
    // enforced when TURNSTILE_SECRET_KEY is set; otherwise skipped so the
    // form still works in dev without Turnstile configured.
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY
    if (turnstileSecret) {
        const token = typeof data.turnstileToken === "string" ? data.turnstileToken.trim() : ""
        if (!token) {
            return NextResponse.json(
                { ok: false, error: "Please complete the verification and try again." },
                { status: 400 }
            )
        }
        try {
            const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({ secret: turnstileSecret, response: token, remoteip: ip }),
            })
            // success alone is not enough: a token minted for another
            // host must not verify here. The widget only runs on the
            // production site and on localhost (local dev), so accept
            // exactly those two hostnames.
            const verifyData = (await verifyRes.json()) as { success?: boolean; hostname?: string }
            const hostnameOk =
                typeof verifyData.hostname === "string" &&
                ["naveen-s.vercel.app", "localhost"].includes(verifyData.hostname)
            if (!verifyData.success || !hostnameOk) {
                return NextResponse.json(
                    { ok: false, error: "Verification failed. Please try again." },
                    { status: 400 }
                )
            }
        } catch {
            return NextResponse.json(
                { ok: false, error: "Verification failed. Please try again." },
                { status: 400 }
            )
        }
    }

    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
        return NextResponse.json(
            { ok: false, error: "Email sending is not configured." },
            { status: 503 }
        )
    }

    const message = typeof data.message === "string" ? data.message.trim() : ""
    const name = typeof data.name === "string" ? data.name.trim().slice(0, 100) : ""
    const email = typeof data.email === "string" ? data.email.trim().slice(0, 200) : ""
    const phone = typeof data.phone === "string" ? data.phone.trim().slice(0, 50) : ""

    if (!message) {
        return NextResponse.json({ ok: false, error: "Message is required." }, { status: 400 })
    }
    if (message.length > 5000) {
        return NextResponse.json({ ok: false, error: "Message is too long." }, { status: 400 })
    }
    if (!name) {
        return NextResponse.json({ ok: false, error: "Name is required." }, { status: 400 })
    }
    if (!email) {
        return NextResponse.json({ ok: false, error: "Email is required." }, { status: 400 })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json({ ok: false, error: "That email address looks invalid." }, { status: 400 })
    }
    if (phone && phone.replace(/\D/g, "").length < 7) {
        return NextResponse.json({ ok: false, error: "That phone number looks incomplete." }, { status: 400 })
    }

    const subject = `Portfolio message from ${name}`
    const lines = [message, `— ${name}`, email]
    if (phone) lines.push(`Phone: ${phone}`)

    try {
        const resend = new Resend(apiKey)
        const { error } = await resend.emails.send({
            from: FROM,
            to: [TO],
            replyTo: email,
            subject,
            text: lines.join("\n"),
        })
        if (error) {
            return NextResponse.json(
                { ok: false, error: "Could not send the message. Please try email instead." },
                { status: 500 }
            )
        }
        return NextResponse.json({ ok: true })
    } catch {
        return NextResponse.json(
            { ok: false, error: "Could not send the message. Please try email instead." },
            { status: 500 }
        )
    }
}
