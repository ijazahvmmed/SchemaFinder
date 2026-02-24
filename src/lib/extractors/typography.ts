// ============================================================
// typography.ts — Typography extraction via Playwright page.evaluate
// Clusters text elements by visual hierarchy, not HTML tags
// ============================================================

import type { Page } from 'playwright';
import type { TypographyResult, TypographyLevel } from '../types';
import { groupByCompositeKey, clusterStrings } from '../clustering';

interface RawTextData {
    fontFamily: string;
    fontSize: number;
    fontWeight: number;
    lineHeight: number;
    letterSpacing: number;
    width: number;
    height: number;
}

/**
 * Extracts typography data from the page.
 * Waits for fonts to load, then collects computed styles from all visible text.
 * Groups by (fontSize, fontWeight, lineHeightRatio) and infers hierarchy labels.
 */
export async function extractTypography(page: Page): Promise<TypographyResult> {
    const rawData = await page.evaluate(async () => {
        // Wait for all fonts to load
        await document.fonts.ready;

        const results: RawTextData[] = [];
        const seen = new Set<Element>();

        // Get all elements that contain text
        const allElements = document.querySelectorAll('*');

        for (const el of allElements) {
            if (seen.has(el)) continue;

            // Skip hidden elements
            const style = window.getComputedStyle(el);
            if (
                style.display === 'none' ||
                style.visibility === 'hidden' ||
                style.opacity === '0'
            ) continue;

            // Only process elements with direct text content
            const hasDirectText = Array.from(el.childNodes).some(
                n => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()
            );
            if (!hasDirectText) continue;

            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            if (rect.top > window.innerHeight * 3) continue; // Only analyze visible + near-viewport

            seen.add(el);

            const fontSize = parseFloat(style.fontSize);
            if (isNaN(fontSize) || fontSize <= 0) continue;

            const lineHeight = style.lineHeight === 'normal'
                ? fontSize * 1.2
                : parseFloat(style.lineHeight);

            const letterSpacing = style.letterSpacing === 'normal'
                ? 0
                : parseFloat(style.letterSpacing);

            results.push({
                fontFamily: style.fontFamily,
                fontSize: Math.round(fontSize * 10) / 10,
                fontWeight: parseInt(style.fontWeight) || 400,
                lineHeight: Math.round((isNaN(lineHeight) ? fontSize * 1.2 : lineHeight) * 10) / 10,
                letterSpacing: Math.round((isNaN(letterSpacing) ? 0 : letterSpacing) * 100) / 100,
                width: Math.round(rect.width),
                height: Math.round(rect.height),
            });
        }

        return results;
    });

    // ——— Cluster typography into hierarchy levels ———

    // Group by composite key: (rounded fontSize, fontWeight)
    const groups = groupByCompositeKey(rawData, item => {
        const sizeKey = Math.round(item.fontSize);
        return `${sizeKey}_${item.fontWeight}`;
    });

    // Convert groups to TypographyLevel entries
    const levels: TypographyLevel[] = [];
    for (const [, items] of groups) {
        if (items.length < 2) continue; // Skip one-offs

        const avgFontSize = items.reduce((s, i) => s + i.fontSize, 0) / items.length;
        const avgLineHeight = items.reduce((s, i) => s + i.lineHeight, 0) / items.length;
        const avgLetterSpacing = items.reduce((s, i) => s + i.letterSpacing, 0) / items.length;
        const avgWidth = items.reduce((s, i) => s + i.width, 0) / items.length;
        const avgHeight = items.reduce((s, i) => s + i.height, 0) / items.length;

        levels.push({
            label: '', // Assigned below
            fontFamily: items[0].fontFamily,
            fontSize: Math.round(avgFontSize * 10) / 10,
            fontWeight: items[0].fontWeight,
            lineHeight: Math.round(avgLineHeight * 10) / 10,
            lineHeightRatio: Math.round((avgLineHeight / avgFontSize) * 100) / 100,
            letterSpacing: Math.round(avgLetterSpacing * 100) / 100,
            letterTightness: avgFontSize > 0
                ? Math.round((avgLetterSpacing / avgFontSize) * 1000) / 1000
                : 0,
            sampleCount: items.length,
            avgWidth: Math.round(avgWidth),
            avgHeight: Math.round(avgHeight),
        });
    }

    // Sort by font size descending and assign hierarchy labels
    levels.sort((a, b) => b.fontSize - a.fontSize);
    const labelMap = [
        'Display', 'H1', 'H2', 'H3', 'H4', 'H5',
        'Subtitle', 'Body Large', 'Body', 'Body Small',
        'Caption', 'Overline', 'Micro'
    ];
    levels.forEach((level, i) => {
        level.label = i < labelMap.length ? labelMap[i] : `Level ${i + 1}`;
    });

    // ——— Font families ———
    const fontFamilies = clusterStrings(rawData.map(d => d.fontFamily))
        .slice(0, 10)
        .map(c => ({ family: c.value, count: c.count, percentage: Math.round(c.percentage * 10) / 10 }));

    return { levels: levels.slice(0, 10), fontFamilies };
}
