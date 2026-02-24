// ============================================================
// animations.ts — Animation & motion pattern extraction
// Detects CSS transitions, transforms, keyframes, and observers
// ============================================================

import type { Page } from 'playwright';
import type { AnimationResult } from '../types';

/**
 * Extracts animation and motion patterns from the page.
 * Scans computed styles for transitions/transforms,
 * stylesheets for @keyframes, and scripts for IntersectionObserver.
 */
export async function extractAnimations(page: Page): Promise<AnimationResult> {
    return await page.evaluate(() => {
        const transitionMap = new Map<string, number>();
        const transformTypes = new Map<string, number>();
        const keyframeNames = new Set<string>();

        // ——— Scan elements for transitions and transforms ———
        const elements = document.querySelectorAll('*');

        for (const el of elements) {
            const style = window.getComputedStyle(el);

            // Transitions
            const transitionProp = style.transitionProperty;
            const transitionDur = style.transitionDuration;
            const transitionEase = style.transitionTimingFunction;

            if (transitionProp && transitionProp !== 'none' && transitionProp !== 'all') {
                const props = transitionProp.split(',').map(p => p.trim());
                const durations = transitionDur.split(',').map(p => p.trim());
                const easings = transitionEase.split(',').map(p => p.trim());

                for (let i = 0; i < props.length; i++) {
                    const dur = durations[i] || durations[0] || '0s';
                    const ease = easings[i] || easings[0] || 'ease';

                    // Skip zero-duration transitions
                    if (dur === '0s' || dur === '0ms') continue;

                    const key = `${props[i]}|${dur}|${ease}`;
                    transitionMap.set(key, (transitionMap.get(key) || 0) + 1);
                }
            }

            // Also catch "all" transitions with non-zero duration
            if (transitionProp === 'all' && transitionDur !== '0s' && transitionDur !== '0ms') {
                const key = `all|${transitionDur}|${transitionEase}`;
                transitionMap.set(key, (transitionMap.get(key) || 0) + 1);
            }

            // Transforms
            const transform = style.transform;
            if (transform && transform !== 'none') {
                // Parse transform functions
                const matches = transform.match(/(\w+)\(/g);
                if (matches) {
                    for (const match of matches) {
                        const type = match.replace('(', '');
                        transformTypes.set(type, (transformTypes.get(type) || 0) + 1);
                    }
                }
            }
        }

        // ——— Scan stylesheets for @keyframes ———
        try {
            for (const sheet of document.styleSheets) {
                try {
                    const rules = sheet.cssRules || sheet.rules;
                    if (!rules) continue;

                    for (const rule of rules) {
                        if (rule instanceof CSSKeyframesRule) {
                            keyframeNames.add(rule.name);
                        }
                    }
                } catch {
                    // CORS — can't read cross-origin stylesheets, skip
                }
            }
        } catch {
            // StyleSheet access not available
        }

        // ——— Detect IntersectionObserver usage ———
        // Check if any scripts on the page reference IntersectionObserver
        let hasIntersectionObserver = false;
        const scripts = document.querySelectorAll('script');
        for (const script of scripts) {
            if (script.textContent?.includes('IntersectionObserver')) {
                hasIntersectionObserver = true;
                break;
            }
        }
        // Also check if it's been instantiated (common pattern)
        if (!hasIntersectionObserver) {
            // @ts-ignore — checking global
            hasIntersectionObserver = typeof (window as any).__intersectionObserverCount !== 'undefined';
        }

        // ——— Format results ———
        const transitions = [...transitionMap.entries()]
            .map(([key, count]) => {
                const [property, duration, easing] = key.split('|');
                return { property, duration, easing, count };
            })
            .sort((a, b) => b.count - a.count)
            .slice(0, 15);

        const transforms = [...transformTypes.entries()]
            .map(([type, count]) => ({ type, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);

        // ——— Build human-readable summary ———
        const summaryParts: string[] = [];
        if (transitions.length > 0) {
            const topTransition = transitions[0];
            summaryParts.push(
                `${transitions.length} transition pattern(s) detected. Most common: ${topTransition.property} (${topTransition.duration}, ${topTransition.easing})`
            );
        }
        if (transforms.length > 0) {
            summaryParts.push(`${transforms.length} transform type(s) in use: ${transforms.map(t => t.type).join(', ')}`);
        }
        if (keyframeNames.size > 0) {
            summaryParts.push(`${keyframeNames.size} @keyframes animation(s): ${[...keyframeNames].join(', ')}`);
        }
        if (hasIntersectionObserver) {
            summaryParts.push('IntersectionObserver detected (scroll-triggered animations likely)');
        }
        if (summaryParts.length === 0) {
            summaryParts.push('No significant animation patterns detected');
        }

        return {
            transitions,
            transforms,
            hasIntersectionObserver,
            keyframeAnimations: [...keyframeNames],
            motionSummary: summaryParts.join('. ') + '.',
        };
    });
}
