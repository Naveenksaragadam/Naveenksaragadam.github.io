// Shared helpers for the Calendly API routes (/api/calendly/*).
// The Personal Access Token never leaves the server: it is only ever sent
// to api.calendly.com in an Authorization header, and no part of it is
// logged or returned to the browser. Errors sent to the browser carry a
// machine-readable `code` the scheduler uses to pick a friendly message,
// never the upstream error body.

import { NextResponse } from 'next/server';

export type CalendlyErrorCode =
    | 'config'
    | 'auth'
    | 'rate_limited'
    | 'upstream'
    | 'bad_request';

const CALENDLY_API_BASE = 'https://api.calendly.com';

// Token missing entirely. The scheduler treats this as "booking is not
// set up", not as a Calendly outage.
export function missingTokenResponse() {
    return NextResponse.json(
        { error: 'Booking is not configured', code: 'config' as CalendlyErrorCode },
        { status: 500 }
    );
}

// Calendly user and event-type URIs are api.calendly.com URLs. Anything
// else is a bad request, not something to forward to Calendly.
export function isCalendlyApiUri(value: string | null): value is string {
    if (!value) return false;
    try {
        return new URL(value).origin === CALENDLY_API_BASE;
    } catch {
        return false;
    }
}

export class CalendlyApiError extends Error {
    kind: CalendlyErrorCode;
    status: number;

    constructor(kind: CalendlyErrorCode, status: number, message: string) {
        super(message);
        this.kind = kind;
        this.status = status;
    }
}

// One Calendly call with a 10s timeout. Throws CalendlyApiError with a
// kind the client can act on. Logs only the endpoint path and status,
// never request or response bodies.
export async function calendlyFetch(path: string, token: string): Promise<unknown> {
    const endpoint = path.split('?')[0];
    let res: Response;
    try {
        res = await fetch(`${CALENDLY_API_BASE}${path}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            signal: AbortSignal.timeout(10000),
        });
    } catch (error) {
        console.error(`[Calendly API] request failed (${(error as Error)?.name || 'network'}): ${endpoint}`);
        throw new CalendlyApiError('upstream', 502, 'Calendly could not be reached');
    }

    if (res.ok) return res.json();

    if (res.status === 401 || res.status === 403) {
        console.error(`[Calendly API] auth failed (${res.status}): ${endpoint}`);
        throw new CalendlyApiError('auth', 500, 'Calendly authentication failed');
    }
    if (res.status === 429) {
        console.error(`[Calendly API] rate limited: ${endpoint}`);
        throw new CalendlyApiError('rate_limited', 429, 'Calendly rate limit reached');
    }
    console.error(`[Calendly API] upstream error (${res.status}): ${endpoint}`);
    throw new CalendlyApiError('upstream', 502, 'Calendly returned an error');
}

export function calendlyErrorResponse(error: unknown) {
    if (error instanceof CalendlyApiError) {
        return NextResponse.json(
            { error: error.message, code: error.kind },
            { status: error.status }
        );
    }
    console.error('[Calendly API] unexpected error:', error);
    return NextResponse.json(
        { error: 'Calendly could not be reached', code: 'upstream' as CalendlyErrorCode },
        { status: 502 }
    );
}
