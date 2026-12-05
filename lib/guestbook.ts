// Guestbook storage + validation, shared by the guestbook API route.
// Storage is Prisma Postgres (plain PostgreSQL) accessed with `pg` —
// parameterized queries, no ORM codegen, so there is no `prisma
// generate` build step. The table is created once from db/schema.sql
// (see docs/guestbook.md). Env vars are set automatically by the Prisma
// Marketplace integration (copied to .env.local for local dev):
//   DATABASE_URL_POOLED — pooled connection, used for app traffic.
//   DATABASE_URL — direct connection, used for migrations.
// Delete is owner-only, guarded by a secret token (never committed):
//   GUESTBOOK_ADMIN_TOKEN — generate with `openssl rand -hex 32`.
// Unlocking with the token issues a short-lived admin session bound to
// the IP that unlocked: HMAC-SHA256 of `ip.expiry`, keyed by the token
// itself, so only the server can mint one and it cannot be replayed
// from another IP. The page stores the session, never the raw token,
// and the server keeps no record of unlocked IPs.
import { createHmac, timingSafeEqual } from "crypto";
import { Pool } from "pg";

export interface GuestbookEntry {
    id: string;
    firstName: string;
    lastName: string;
    message: string;
    createdAt: string;
}

const MAX_ENTRIES = 200;
const MAX_NAME = 50;
const MAX_MESSAGE = 500;

let pool: Pool | null = null;

export function getPool(): Pool | null {
    const connectionString = process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL;
    if (!connectionString) return null;
    if (!pool) {
        pool = new Pool({ connectionString, max: 5 });
    }
    return pool;
}

function cleanName(value: unknown): string {
    if (typeof value !== "string") return "";
    // Strip CR/LF so names can't smuggle header-style line breaks.
    return value.replace(/[\r\n]/g, "").trim().slice(0, MAX_NAME);
}

function cleanMessage(value: unknown): string {
    if (typeof value !== "string") return "";
    return value.replace(/\r/g, "").trim().slice(0, MAX_MESSAGE);
}

export function validateEntry(body: unknown): {
    entry?: { firstName: string; lastName: string; message: string };
    error?: string;
} {
    const data = (body ?? {}) as { firstName?: unknown; lastName?: unknown; message?: unknown };
    const firstName = cleanName(data.firstName);
    const lastName = cleanName(data.lastName);
    const message = cleanMessage(data.message);
    if (!firstName) return { error: "First name is required." };
    if (!lastName) return { error: "Last name is required." };
    if (!message) return { error: "Please write a message." };
    return { entry: { firstName, lastName, message } };
}

interface EntryRow {
    id: string;
    first_name: string;
    last_name: string;
    message: string;
    created_at: Date;
}

function toEntry(row: EntryRow): GuestbookEntry {
    return {
        id: row.id,
        firstName: row.first_name,
        lastName: row.last_name,
        message: row.message,
        createdAt: row.created_at.toISOString(),
    };
}

export async function listEntries(pool: Pool): Promise<GuestbookEntry[]> {
    const { rows } = await pool.query<EntryRow>(
        `SELECT id, first_name, last_name, message, created_at
         FROM guestbook_entries ORDER BY created_at DESC LIMIT $1`,
        [MAX_ENTRIES]
    );
    return rows.map(toEntry);
}

export async function storeEntry(pool: Pool, entry: GuestbookEntry): Promise<void> {
    await pool.query(
        `INSERT INTO guestbook_entries (id, first_name, last_name, message, created_at)
         VALUES ($1, $2, $3, $4, $5)`,
        [entry.id, entry.firstName, entry.lastName, entry.message, entry.createdAt]
    );
}

export async function deleteEntry(pool: Pool, id: string): Promise<boolean> {
    const { rowCount } = await pool.query(`DELETE FROM guestbook_entries WHERE id = $1`, [id]);
    return (rowCount ?? 0) > 0;
}

export async function updateEntry(
    pool: Pool,
    id: string,
    entry: { firstName: string; lastName: string; message: string }
): Promise<GuestbookEntry | null> {
    const { rows } = await pool.query<EntryRow>(
        `UPDATE guestbook_entries SET first_name = $2, last_name = $3, message = $4
         WHERE id = $1
         RETURNING id, first_name, last_name, message, created_at`,
        [id, entry.firstName, entry.lastName, entry.message]
    );
    const row = rows[0];
    return row ? toEntry(row) : null;
}

export function isAdminToken(token: string | null): boolean {
    const expected = process.env.GUESTBOOK_ADMIN_TOKEN;
    if (!expected || !token) return false;
    const a = Buffer.from(token);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
}

// Admin sessions: 24h, bound to the IP that unlocked. The session value
// is `expiry.signature`; the IP itself is never stored or sent, it is
// only an HMAC input, so a session minted for one IP fails from any
// other. Only a valid token can mint one (the token is the HMAC key).
const ADMIN_SESSION_TTL_SECONDS = 24 * 60 * 60;

export function createAdminSession(ip: string): string | null {
    const secret = process.env.GUESTBOOK_ADMIN_TOKEN;
    if (!secret) return null;
    const expiry = Math.floor(Date.now() / 1000) + ADMIN_SESSION_TTL_SECONDS;
    const signature = createHmac("sha256", secret).update(`${ip}.${expiry}`).digest("hex");
    return `${expiry}.${signature}`;
}

export function verifyAdminSession(session: string | null, ip: string): boolean {
    const secret = process.env.GUESTBOOK_ADMIN_TOKEN;
    if (!secret || !session) return false;
    const dot = session.indexOf(".");
    if (dot <= 0) return false;
    const expiry = Number(session.slice(0, dot));
    const signature = session.slice(dot + 1);
    if (!Number.isFinite(expiry) || expiry < Date.now() / 1000) return false;
    const expected = createHmac("sha256", secret).update(`${ip}.${expiry}`).digest("hex");
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
}

// Postgres error 42P01: relation (table) does not exist — the schema
// has not been applied yet. The route turns this into a 503 that says
// so, instead of a bare 500.
export function isTableMissingError(error: unknown): boolean {
    return (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: unknown }).code === "42P01"
    );
}
