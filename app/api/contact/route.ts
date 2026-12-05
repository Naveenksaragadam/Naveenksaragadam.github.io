import { NextResponse } from "next/server"
import nodemailer from "nodemailer"

export const runtime = "nodejs"

// POST /api/contact — sends a visitor's message to Naveen via Gmail SMTP.
// Env vars (set in Vercel, never committed):
//   GMAIL_USER          — the Gmail address that sends (naveens0519@gmail.com)
//   GMAIL_APP_PASSWORD  — a Gmail App Password (16 chars, needs 2-Step Verification)
// If the env vars are missing the route answers 503 and the modal falls back
// to opening Gmail compose in a new tab with the message pre-filled.
// Name, email and message are required; phone (with country code) is optional.
export async function POST(req: Request) {
    const user = process.env.GMAIL_USER
    // Google shows App Passwords in four groups of 4 letters with spaces;
    // Gmail expects them without spaces, so strip any whitespace.
    const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "")
    if (!user || !pass) {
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
        const transporter = nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 465,
            secure: true,
            auth: { user, pass },
        })
        await transporter.sendMail({
            from: user,
            to: user,
            replyTo: email,
            subject,
            text: lines.join("\n"),
        })
        return NextResponse.json({ ok: true })
    } catch {
        return NextResponse.json(
            { ok: false, error: "Could not send the message. Please try email instead." },
            { status: 500 }
        )
    }
}
