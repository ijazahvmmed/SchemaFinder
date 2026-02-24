// ============================================================
// clustering.ts — Frequency-based clustering utilities
// Used across all extractors for pattern detection
// ============================================================

export interface ClusterResult<T = number> {
    value: T;
    count: number;
    percentage: number;
}

/**
 * Rounds a number to the nearest base value.
 * E.g., roundToBase(13, 4) → 12, roundToBase(15, 8) → 16
 */
export function roundToBase(value: number, base: number): number {
    return Math.round(value / base) * base;
}

/**
 * Frequency-based clustering for numeric values.
 * Groups nearby values (within `tolerance`) and removes outliers
 * below `minPercentage` threshold.
 */
export function clusterNumbers(
    values: number[],
    options: {
        tolerance?: number;    // Max distance to merge values (default: 1)
        minPercentage?: number; // Min % to keep (default: 2%)
        roundTo?: number;      // Round values to nearest N before clustering
    } = {}
): ClusterResult[] {
    const { tolerance = 1, minPercentage = 2, roundTo } = options;

    if (values.length === 0) return [];

    // Optionally round values
    const processed = roundTo ? values.map(v => roundToBase(v, roundTo)) : values.map(v => Math.round(v));

    // Count frequencies
    const freq = new Map<number, number>();
    for (const v of processed) {
        if (v <= 0) continue; // Skip zero/negative
        freq.set(v, (freq.get(v) || 0) + 1);
    }

    // Sort by value
    const sorted = [...freq.entries()].sort((a, b) => a[0] - b[0]);

    // Merge nearby values
    const merged: { value: number; count: number }[] = [];
    for (const [val, count] of sorted) {
        const last = merged[merged.length - 1];
        if (last && Math.abs(last.value - val) <= tolerance) {
            // Weighted merge — keep the more common value
            if (count > last.count) {
                last.value = val;
            }
            last.count += count;
        } else {
            merged.push({ value: val, count });
        }
    }

    const total = processed.filter(v => v > 0).length;

    // Filter outliers
    return merged
        .map(m => ({
            value: m.value,
            count: m.count,
            percentage: (m.count / total) * 100,
        }))
        .filter(m => m.percentage >= minPercentage)
        .sort((a, b) => b.count - a.count);
}

/**
 * Cluster strings by exact match (for font families, easing functions, etc.)
 */
export function clusterStrings(values: string[]): ClusterResult<string>[] {
    if (values.length === 0) return [];

    const freq = new Map<string, number>();
    for (const v of values) {
        const normalized = v.trim().toLowerCase();
        if (!normalized) continue;
        freq.set(normalized, (freq.get(normalized) || 0) + 1);
    }

    const total = values.length;

    return [...freq.entries()]
        .map(([value, count]) => ({
            value,
            count,
            percentage: (count / total) * 100,
        }))
        .sort((a, b) => b.count - a.count);
}

/**
 * Detects a spacing scale from clustered values.
 * Attempts to find a common base (e.g., 4px or 8px grid).
 */
export function detectScale(values: number[]): {
    scale: number[];
    base: number | null;
} {
    const clusters = clusterNumbers(values, { tolerance: 2, minPercentage: 1 });
    const scale = clusters.map(c => c.value).sort((a, b) => a - b);

    // Try to detect a base unit
    let base: number | null = null;
    for (const candidate of [4, 8, 6, 5, 10]) {
        const matches = scale.filter(v => v % candidate === 0);
        if (matches.length >= scale.length * 0.6) {
            base = candidate;
            break;
        }
    }

    return { scale, base };
}

/**
 * Groups items by a composite key, useful for typography clustering
 * where we group by (fontSize, fontWeight, lineHeightRatio).
 */
export function groupByCompositeKey<T>(
    items: T[],
    keyFn: (item: T) => string
): Map<string, T[]> {
    const groups = new Map<string, T[]>();
    for (const item of items) {
        const key = keyFn(item);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(item);
    }
    return groups;
}
