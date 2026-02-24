// ============================================================
// spacing.ts — Spacing system extraction via Playwright
// Collects margin, padding, gap values and detects scale patterns
// ============================================================

import type { Page } from 'playwright';
import type { SpacingResult } from '../types';
import { clusterNumbers, detectScale } from '../clustering';

/**
 * Extracts spacing values from all visible elements.
 * Collects margin, padding, and gap computed styles.
 * Clusters values and detects a spacing scale (e.g. 4px or 8px grid).
 */
export async function extractSpacing(page: Page): Promise<SpacingResult> {
    const rawData = await page.evaluate(() => {
        const margins: number[] = [];
        const paddings: number[] = [];
        const gaps: number[] = [];

        const elements = document.querySelectorAll('*');

        for (const el of elements) {
            const style = window.getComputedStyle(el);

            // Skip hidden elements
            if (style.display === 'none' || style.visibility === 'hidden') continue;

            const rect = el.getBoundingClientRect();
            if (rect.width === 0 && rect.height === 0) continue;
            if (rect.top > window.innerHeight * 3) continue;

            // Margins
            const mt = parseFloat(style.marginTop) || 0;
            const mr = parseFloat(style.marginRight) || 0;
            const mb = parseFloat(style.marginBottom) || 0;
            const ml = parseFloat(style.marginLeft) || 0;
            [mt, mr, mb, ml].forEach(v => { if (v > 0) margins.push(Math.round(v)); });

            // Paddings
            const pt = parseFloat(style.paddingTop) || 0;
            const pr = parseFloat(style.paddingRight) || 0;
            const pb = parseFloat(style.paddingBottom) || 0;
            const pl = parseFloat(style.paddingLeft) || 0;
            [pt, pr, pb, pl].forEach(v => { if (v > 0) paddings.push(Math.round(v)); });

            // Gaps (for flex/grid containers)
            const rowGap = parseFloat(style.rowGap) || 0;
            const colGap = parseFloat(style.columnGap) || 0;
            if (rowGap > 0) gaps.push(Math.round(rowGap));
            if (colGap > 0) gaps.push(Math.round(colGap));
        }

        return { margins, paddings, gaps };
    });

    // Combine all values for scale detection
    const allValues = [...rawData.margins, ...rawData.paddings, ...rawData.gaps];
    const { scale, base } = detectScale(allValues);

    // Cluster individual categories
    const marginClusters = clusterNumbers(rawData.margins, { tolerance: 2, minPercentage: 2 })
        .slice(0, 15)
        .map(c => ({ value: c.value, count: c.count }));

    const paddingClusters = clusterNumbers(rawData.paddings, { tolerance: 2, minPercentage: 2 })
        .slice(0, 15)
        .map(c => ({ value: c.value, count: c.count }));

    const gapClusters = clusterNumbers(rawData.gaps, { tolerance: 2, minPercentage: 2 })
        .slice(0, 15)
        .map(c => ({ value: c.value, count: c.count }));

    return {
        scale,
        base,
        margins: marginClusters,
        paddings: paddingClusters,
        gaps: gapClusters,
    };
}
