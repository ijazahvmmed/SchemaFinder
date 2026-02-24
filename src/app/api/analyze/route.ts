// ============================================================
// /api/analyze — POST handler
// Accepts { url: string }, returns AnalysisResult JSON
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { analyzeWebsite } from '@/lib/analyzer';

// Increase the default timeout for this route
export const maxDuration = 120; // seconds

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { url } = body;

        // Validate URL
        if (!url || typeof url !== 'string') {
            return NextResponse.json(
                { error: 'Missing or invalid "url" parameter' },
                { status: 400 }
            );
        }

        // Basic URL validation
        let parsedUrl: URL;
        try {
            parsedUrl = new URL(url);
            if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
                throw new Error('Invalid protocol');
            }
        } catch {
            return NextResponse.json(
                { error: 'Invalid URL. Must be a valid http:// or https:// URL.' },
                { status: 400 }
            );
        }

        // Run analysis
        const result = await analyzeWebsite(parsedUrl.toString());

        return NextResponse.json(result);
    } catch (error) {
        console.error('[SchemaFinder] Analysis error:', error);

        const message = error instanceof Error ? error.message : 'Unknown error';

        // Differentiate between timeout and other errors
        if (message.includes('Timeout') || message.includes('timeout')) {
            return NextResponse.json(
                {
                    error: 'Analysis timed out. The website may be too slow or blocking automated access.',
                    details: message,
                },
                { status: 504 }
            );
        }

        return NextResponse.json(
            {
                error: 'Analysis failed',
                details: message,
            },
            { status: 500 }
        );
    }
}
