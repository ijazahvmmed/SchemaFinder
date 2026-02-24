// ============================================================
// layout.ts — Layout system extraction via Playwright
// Detects flex/grid usage, container patterns, column behavior
// ============================================================

import type { Page } from 'playwright';
import type { LayoutResult } from '../types';

/**
 * Extracts layout information from the page.
 * Detects flex vs grid usage, container max-widths, and column stacking.
 */
export async function extractLayout(page: Page): Promise<LayoutResult> {
    return await page.evaluate(() => {
        let flexCount = 0;
        let gridCount = 0;
        let multiColumnCount = 0;
        let stackedCount = 0;
        const maxWidths: number[] = [];

        const elements = document.querySelectorAll('*');

        for (const el of elements) {
            const style = window.getComputedStyle(el);
            if (style.display === 'none') continue;

            const rect = el.getBoundingClientRect();
            if (rect.width === 0 && rect.height === 0) continue;

            const display = style.display;

            // Flex detection
            if (display === 'flex' || display === 'inline-flex') {
                flexCount++;

                const direction = style.flexDirection;
                if (direction === 'column' || direction === 'column-reverse') {
                    stackedCount++;
                }

                // Check if this flex container has multiple children in a row
                const children = el.children;
                if (children.length > 1 && (direction === 'row' || direction === 'row-reverse')) {
                    // Check if children are actually side by side
                    const firstChild = children[0]?.getBoundingClientRect();
                    const secondChild = children[1]?.getBoundingClientRect();
                    if (firstChild && secondChild && secondChild.left > firstChild.left) {
                        multiColumnCount++;
                    }
                }
            }

            // Grid detection
            if (display === 'grid' || display === 'inline-grid') {
                gridCount++;

                const cols = style.gridTemplateColumns;
                if (cols && cols !== 'none') {
                    const colCount = cols.split(/\s+/).filter(c => c && c !== 'none').length;
                    if (colCount > 1) {
                        multiColumnCount++;
                    }
                }
            }

            // Container pattern: max-width + centered (margin auto)
            const maxWidth = parseFloat(style.maxWidth);
            if (
                !isNaN(maxWidth) &&
                maxWidth > 0 &&
                maxWidth < 10000 &&
                (style.marginLeft === 'auto' || style.marginRight === 'auto')
            ) {
                maxWidths.push(Math.round(maxWidth));
            }
        }

        // Cluster max-widths
        const widthFreq = new Map<number, number>();
        for (const w of maxWidths) {
            // Round to nearest 10px for clustering
            const rounded = Math.round(w / 10) * 10;
            widthFreq.set(rounded, (widthFreq.get(rounded) || 0) + 1);
        }

        const containers = [...widthFreq.entries()]
            .map(([maxWidth, count]) => ({ maxWidth, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        const dominantLayout: 'flex' | 'grid' | 'mixed' =
            flexCount > 0 && gridCount > 0
                ? 'mixed'
                : gridCount > flexCount
                    ? 'grid'
                    : 'flex';

        return {
            flexCount,
            gridCount,
            containers,
            multiColumnCount,
            stackedCount,
            dominantLayout,
        };
    });
}
