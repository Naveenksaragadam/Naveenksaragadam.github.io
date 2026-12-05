import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import {
    createAdminSession,
    deleteEntry,
    getPool,
    isAdminToken,
    isTableMissingError,
    listEntries,
    storeEntry,
    updateEntry,
    validateEntry,
    verifyAdminSession,
    type GuestbookEntry,
} from "@/lib/guestbook";

export const runtime = "nodejs";

// GET /api/guestbook — public list, newest first.
// GET /api/guestbook?admin=1 — is this IP's saved admin session still
// valid? Answers { unlocked: true/false }; it never unlocks anything.
// POST /api/guestbook — create an entry (rate limit, honeypot, Turnstile).
// DELETE /api/guestbook?id=... — owner-only, Bearer GUESTBOOK_ADMIN_TOKEN
// or a valid x-admin-session for this IP (see lib/guestbook.ts).
// PATCH /api/guestbook?id=... — owner-only edit, same gate; validates
// like a new entry and updates the row in place, keeping its date.
// DELETE with no id is the admin unlock probe from the page: the token
// is checked first, so 200 means the token is valid, 401 means wrong;
// a valid unlock returns a 24h session bound to the caller's IP.
// Env vars (Vercel + .env.local, never committed):
//   DATABASE_URL_POOLED / DATABASE_URL — set automatically by the Prisma
//     Marketplace integration. The table comes from db/schema.sql.
//   TURNSTILE_SECRET_KEY — the same key as the contact forms.
//   GUESTBOOK_ADMIN_TOKEN — generate with `openssl rand -hex 32`.
// If the database is not configured, GET returns an empty list with
// configured: false and POST/DELETE answer 503, so the page degrades
// gracefully instead of breaking.

// Rate limit: max 5 posts per IP per 10 minutes, same shape as the
// contact route. In-memory only, so it resets on cold start.
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const rateLimitHits = new Map<string, number[]>();

function getClientIp(req: Request): string {
    // X-Forwarded-For is a chain: client, proxy1, proxy2, ... The client
    // can spoof every hop except the last one, which the trusted proxy
    // (Vercel's edge) appends when the request reaches it. Take the last
    // hop, not the first, so a spoofed first entry cannot fake the IP.
    // This also feeds the IP-bound admin session, so minting and checking
    // must use the same derivation — they do, both call this.
    const forwarded = req.headers.get("x-forwarded-for");
    if (forwarded) {
        const hops = forwarded.split(",").map((h) => h.trim()).filter(Boolean);
        if (hops.length > 0) return hops[hops.length - 1];
    }
    return req.headers.get("x-real-ip") ?? "unknown";
}

function isRateLimited(ip: string): boolean {
    const now = Date.now();
    // Evict entries whose hits are all older than the window, so the map
    // does not grow forever across requests on a warm serverless instance.
    for (const [key, times] of rateLimitHits) {
        const fresh = times.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
        if (fresh.length === 0) rateLimitHits.delete(key);
        else rateLimitHits.set(key, fresh);
    }
    const hits = (rateLimitHits.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (hits.length >= RATE_LIMIT_MAX) {
        rateLimitHits.set(ip, hits);
        return true;
    }
    hits.push(now);
    rateLimitHits.set(ip, hits);
    return false;
}

async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (!secret) return true;
    try {
        const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({ secret, response: token, remoteip: ip }),
        });
        // success alone is not enough: a token minted for another host
        // must not verify here. The widget only runs on the production
        // site and on localhost (local dev), so accept exactly those two.
        const verifyData = (await verifyRes.json()) as { success?: boolean; hostname?: string };
        const hostnameOk =
            typeof verifyData.hostname === "string" &&
            ["naveen-s.vercel.app", "localhost"].includes(verifyData.hostname);
        return verifyData.success === true && hostnameOk;
    } catch {
        return false;
    }
}

function tableMissingResponse() {
    return NextResponse.json(
        { ok: false, error: "The guestbook table has not been created yet." },
        { status: 503 }
    );
}

// Owner-only gate, shared by DELETE and PATCH: a valid Bearer token or
// a valid x-admin-session for this IP. No token means no unlock, ever:
// a session can only be minted by a valid token, and only works from
// the IP that unlocked.
function authorizeAdmin(req: Request): boolean {
    if (!process.env.GUESTBOOK_ADMIN_TOKEN) return false;
    const ip = getClientIp(req);
    const auth = req.headers.get("authorization") ?? "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    const session = req.headers.get("x-admin-session") ?? "";
    return isAdminToken(token) || verifyAdminSession(session, ip);
}

export async function GET(req: Request) {
    if (new URL(req.url).searchParams.get("admin") === "1") {
        // Unlock check only: a saved session stays valid for the IP that
        // unlocked it, and nowhere else. Nothing is unlocked here.
        const session = req.headers.get("x-admin-session") ?? "";
        const unlocked = verifyAdminSession(session, getClientIp(req));
        return NextResponse.json({ ok: true, unlocked });
    }
    const pool = getPool();
    if (!pool) {
        return NextResponse.json({ ok: true, configured: false, entries: [] });
    }
    try {
        const entries = await listEntries(pool);
        return NextResponse.json({ ok: true, configured: true, entries });
    } catch (error) {
        if (isTableMissingError(error)) return tableMissingResponse();
        return NextResponse.json(
            { ok: false, error: "Could not load the guestbook." },
            { status: 503 }
        );
    }
}

export async function POST(req: Request) {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
        return NextResponse.json(
            { ok: false, error: "Too many messages. Please wait a bit and try again." },
            { status: 429 }
        );
    }

    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
    }

    const data = body as {
        firstName?: unknown;
        lastName?: unknown;
        message?: unknown;
        website?: unknown;
        turnstileToken?: unknown;
    };

    // Honeypot: a hidden "website" field real visitors never see or fill.
    // Bots that auto-fill every field trip it; reject the submission.
    const website = typeof data.website === "string" ? data.website.trim() : "";
    if (website) {
        return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
    }

    const validated = validateEntry(data);
    if (validated.error || !validated.entry) {
        return NextResponse.json(
            { ok: false, error: validated.error ?? "Invalid request." },
            { status: 400 }
        );
    }

    // Turnstile: verify the token the form's widget generated. Only
    // enforced when TURNSTILE_SECRET_KEY is set; otherwise skipped so the
    // form still works in dev without Turnstile configured.
    if (process.env.TURNSTILE_SECRET_KEY) {
        const token = typeof data.turnstileToken === "string" ? data.turnstileToken.trim() : "";
        if (!token) {
            return NextResponse.json(
                { ok: false, error: "Please complete the verification and try again." },
                { status: 400 }
            );
        }
        if (!(await verifyTurnstile(token, ip))) {
            return NextResponse.json(
                { ok: false, error: "Verification failed. Please try again." },
                { status: 400 }
            );
        }
    }

    const pool = getPool();
    if (!pool) {
        return NextResponse.json(
            { ok: false, error: "The guestbook is not set up yet." },
            { status: 503 }
        );
    }

    const entry: GuestbookEntry = {
        id: randomUUID(),
        ...validated.entry,
        createdAt: new Date().toISOString(),
    };
    try {
        await storeEntry(pool, entry);
    } catch (error) {
        if (isTableMissingError(error)) return tableMissingResponse();
        return NextResponse.json(
            { ok: false, error: "Could not save your message. Please try again." },
            { status: 503 }
        );
    }
    return NextResponse.json({ ok: true, entry }, { status: 201 });
}

export async function DELETE(req: Request) {
    // Owner-only. The token or a valid session for this IP is checked
    // before the database, so a wrong one gets 401 even when the store
    // is not configured.
    if (!process.env.GUESTBOOK_ADMIN_TOKEN) {
        return NextResponse.json(
            { ok: false, error: "Delete is not set up yet." },
            { status: 503 }
        );
    }
    if (!authorizeAdmin(req)) {
        return NextResponse.json({ ok: false, error: "Not authorized." }, { status: 401 });
    }

    const id = new URL(req.url).searchParams.get("id") ?? "";
    if (!id) {
        // No id: this is the admin unlock probe from the page. The caller
        // is authorized, so mint a fresh 24h session for this IP. The
        // page stores the session, never the raw token.
        return NextResponse.json({ ok: true, verified: true, session: createAdminSession(getClientIp(req)) });
    }

    const pool = getPool();
    if (!pool) {
        return NextResponse.json(
            { ok: false, error: "The guestbook is not set up yet." },
            { status: 503 }
        );
    }
    try {
        const removed = await deleteEntry(pool, id);
        if (!removed) {
            return NextResponse.json({ ok: false, error: "Entry not found." }, { status: 404 });
        }
    } catch (error) {
        if (isTableMissingError(error)) return tableMissingResponse();
        return NextResponse.json(
            { ok: false, error: "Could not delete the entry. Please try again." },
            { status: 503 }
        );
    }
    return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request) {
    // Owner-only edit, same gate as delete. Validates like a new entry
    // (same rules), updates the row in place, keeps the original date.
    if (!process.env.GUESTBOOK_ADMIN_TOKEN) {
        return NextResponse.json(
            { ok: false, error: "Delete is not set up yet." },
            { status: 503 }
        );
    }
    if (!authorizeAdmin(req)) {
        return NextResponse.json({ ok: false, error: "Not authorized." }, { status: 401 });
    }

    const id = new URL(req.url).searchParams.get("id") ?? "";
    if (!id) {
        return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
    }

    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
    }
    const validated = validateEntry(body);
    if (validated.error || !validated.entry) {
        return NextResponse.json(
            { ok: false, error: validated.error ?? "Invalid request." },
            { status: 400 }
        );
    }

    const pool = getPool();
    if (!pool) {
        return NextResponse.json(
            { ok: false, error: "The guestbook is not set up yet." },
            { status: 503 }
        );
    }
    try {
        const updated = await updateEntry(pool, id, validated.entry);
        if (!updated) {
            return NextResponse.json({ ok: false, error: "Entry not found." }, { status: 404 });
        }
        return NextResponse.json({ ok: true, entry: updated });
    } catch (error) {
        if (isTableMissingError(error)) return tableMissingResponse();
        return NextResponse.json(
            { ok: false, error: "Could not update the entry. Please try again." },
            { status: 503 }
        );
    }
}
