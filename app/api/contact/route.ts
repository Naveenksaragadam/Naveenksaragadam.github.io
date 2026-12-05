import { NextResponse } from "next/server"
import { Resend } from "resend"

export const runtime = "nodejs"

// POST /api/contact — sends a visitor's message to Naveen via Resend.
// Env var (set in Vercel and in .env.local for local testing, never committed):
//   RESEND_API_KEY — a Resend API key (starts with re_), from resend.com/api-keys
// The sender is Resend's test address onboarding@resend.dev, which can only
// deliver to the Resend account's own email — that is Naveen's
// naveens0519@gmail.com, so it fits this form (every message goes to him).
// To send from his own domain later, verify it in Resend and change FROM.
// If the key is missing the route answers 503 and the modal falls back to
// opening Gmail compose in a new tab with the message pre-filled.
// Name, email and message are required; phone (with country code) is optional.
const FROM = "Naveen's Portfolio <onboarding@resend.dev>"
const TO = "naveens0519@gmail.com"

export async function POST(req: Request) {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
        return NextResponse.json(
            { ok: false, error: "Email sending is not configured." },
            { status: 503 }
        )
    }

    let body: unknown
    try {
        body = await req.json()
    } catch {
        return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 })
    }

    const data = body as { name?: unknown; email?: unknown; phone?: unknown; message?: unknown }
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
