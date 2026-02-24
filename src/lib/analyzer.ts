// ============================================================
// analyzer.ts — Main orchestrator
// Launches Playwright with two viewports, runs all extractors
// ============================================================

import { chromium, type Browser, type Page } from 'playwright';
import type { AnalysisResult, ViewportAnalysis } from './types';
import { extractTypography } from './extractors/typography';
import { extractSpacing } from './extractors/spacing';
import { extractLayout } from './extractors/layout';
import { extractAnimations } from './extractors/animations';

interface ViewportConfig {
    name: string;
    width: number;
    height: number;
    deviceScaleFactor: number;
    isMobile: boolean;
    userAgent?: string;
}

const DESKTOP_VIEWPORT: ViewportConfig = {
    name: 'desktop',
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    isMobile: false,
};

const MOBILE_VIEWPORT: ViewportConfig = {
    name: 'mobile',
    width: 375,
    height: 812,
    deviceScaleFactor: 2,
    isMobile: true,
    userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
};

/**
 * Runs all extractors on a single page for a given viewport.
 */
async function analyzeViewport(
    browser: Browser,
    url: string,
    viewport: ViewportConfig
): Promise<ViewportAnalysis> {
    const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: viewport.deviceScaleFactor,
        isMobile: viewport.isMobile,
        userAgent:
            viewport.userAgent ??
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        extraHTTPHeaders: {
            'Accept-Language': 'en-US,en;q=0.9',
            Accept:
                'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        },
    });

    const page: Page = await context.newPage();

    try {
        // Strategy: try networkidle first (fast sites), fall back to domcontentloaded
        let navigated = false;
        try {
            await page.goto(url, {
                waitUntil: 'networkidle',
                timeout: 15000,
            });
            navigated = true;
        } catch {
            console.log(
                `[SchemaFinder] networkidle timed out for ${url}, falling back to domcontentloaded`
            );
        }

        if (!navigated) {
            await page.goto(url, {
                waitUntil: 'domcontentloaded',
                timeout: 30000,
            });
            // Give extra time for JS-heavy sites to render
            await page.waitForTimeout(4000);
        }

        // Extra wait for lazy-loaded content and fonts
        await page.waitForTimeout(2000);

        // Wait for fonts to be fully loaded
        await page
            .evaluate(() => document.fonts.ready.then(() => true))
            .catch(() => true);

        // Scroll to trigger lazy content (scroll down and back up)
        await autoScroll(page);

        // Run all extractors
        const [typography, spacing, layout, animations] = await Promise.all([
            extractTypography(page),
            extractSpacing(page),
            extractLayout(page),
            extractAnimations(page),
        ]);

        return { typography, spacing, layout, animations };
    } finally {
        await context.close();
    }
}

/**
 * Auto-scrolls the page to trigger lazy-loaded content.
 * Scrolls in steps, then returns to top.
 */
async function autoScroll(page: Page): Promise<void> {
    await page.evaluate(async () => {
        const scrollHeight = document.documentElement.scrollHeight;
        const viewportHeight = window.innerHeight;
        const steps = Math.min(Math.ceil(scrollHeight / viewportHeight), 10);

        for (let i = 0; i <= steps; i++) {
            window.scrollTo(0, (scrollHeight / steps) * i);
            await new Promise(r => setTimeout(r, 300));
        }

        // Return to top
        window.scrollTo(0, 0);
        await new Promise(r => setTimeout(r, 500));
    });
}

/**
 * Main analysis entry point.
 * Launches a headless Chromium browser and runs desktop + mobile passes.
 */
export async function analyzeWebsite(url: string): Promise<AnalysisResult> {
    let browser: Browser | null = null;

    try {
        browser = await chromium.launch({
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu',
            ],
        });

        // Run desktop and mobile in sequence (to avoid resource contention)
        console.log(`[SchemaFinder] Analyzing desktop viewport for ${url}...`);
        const desktop = await analyzeViewport(browser, url, DESKTOP_VIEWPORT);

        console.log(`[SchemaFinder] Analyzing mobile viewport for ${url}...`);
        const mobile = await analyzeViewport(browser, url, MOBILE_VIEWPORT);

        return {
            url,
            analyzedAt: new Date().toISOString(),
            desktop,
            mobile,
        };
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}
