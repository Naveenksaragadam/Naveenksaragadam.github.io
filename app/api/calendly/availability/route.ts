import { NextResponse } from 'next/server';
import {
    calendlyErrorResponse,
    calendlyFetch,
    isCalendlyApiUri,
    missingTokenResponse,
} from '../shared';

// Calendly rejects windows over roughly a month, so validate up front
// instead of forwarding a request that is guaranteed to fail.
const MAX_WINDOW_MS = 31 * 24 * 60 * 60 * 1000;

export async function GET(request: Request) {
    const token = process.env.CALENDLY_API_TOKEN;
    const { searchParams } = new URL(request.url);
    const userUri = searchParams.get('userUri');
    const eventTypeUri = searchParams.get('eventTypeUri');
    const startTime = searchParams.get('startTime');
    const endTime = searchParams.get('endTime');

    if (!token) {
        return missingTokenResponse();
    }

    if (!isCalendlyApiUri(userUri) || !isCalendlyApiUri(eventTypeUri) || !startTime || !endTime) {
        return NextResponse.json(
            { error: 'Missing required params', code: 'bad_request' },
            { status: 400 }
        );
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime()) ||
        end <= start ||
        end.getTime() - start.getTime() > MAX_WINDOW_MS
    ) {
        return NextResponse.json(
            { error: 'Invalid time window', code: 'bad_request' },
            { status: 400 }
        );
    }

    try {
        const data = await calendlyFetch(
            `/event_type_available_times?user=${encodeURIComponent(userUri)}&event_type=${encodeURIComponent(eventTypeUri)}&start_time=${encodeURIComponent(startTime)}&end_time=${encodeURIComponent(endTime)}`,
            token
        );
        return NextResponse.json(data);
    } catch (error) {
        return calendlyErrorResponse(error);
    }
}
