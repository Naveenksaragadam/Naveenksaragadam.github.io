import { NextResponse } from 'next/server';
import { calendlyErrorResponse, calendlyFetch, missingTokenResponse } from '../shared';

export async function GET() {
    const token = process.env.CALENDLY_API_TOKEN;

    if (!token) {
        return missingTokenResponse();
    }

    try {
        const data = await calendlyFetch('/users/me', token);
        return NextResponse.json(data);
    } catch (error) {
        return calendlyErrorResponse(error);
    }
}
