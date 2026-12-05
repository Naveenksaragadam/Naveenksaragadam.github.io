import { NextResponse } from 'next/server';
import {
    calendlyErrorResponse,
    calendlyFetch,
    isCalendlyApiUri,
    missingTokenResponse,
} from '../shared';

export async function GET(request: Request) {
    const token = process.env.CALENDLY_API_TOKEN;
    const { searchParams } = new URL(request.url);
    const userUri = searchParams.get('userUri');

    if (!token) {
        return missingTokenResponse();
    }

    if (!isCalendlyApiUri(userUri)) {
        return NextResponse.json(
            { error: 'Missing or invalid userUri param', code: 'bad_request' },
            { status: 400 }
        );
    }

    try {
        const data = await calendlyFetch(
            `/event_types?user=${encodeURIComponent(userUri)}&active=true`,
            token
        );
        return NextResponse.json(data);
    } catch (error) {
        return calendlyErrorResponse(error);
    }
}
