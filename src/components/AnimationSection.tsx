'use client';

import type { AnimationResult } from '@/lib/types';

interface AnimationSectionProps {
    data: AnimationResult;
}

export default function AnimationSection({ data }: AnimationSectionProps) {
    const hasContent = data.transitions.length > 0 ||
        data.transforms.length > 0 ||
        data.keyframeAnimations.length > 0 ||
        data.hasIntersectionObserver;

    return (
        <div className="section-card">
            <div className="section-header">
                <h2 className="section-title">
                    Animation <span className="section-title-accent">& Motion</span>
                </h2>
                <span className="section-badge">
                    {data.transitions.length + data.transforms.length} patterns
                </span>
            </div>

            {/* Summary */}
            <div className="motion-summary">
                {data.motionSummary}
            </div>

            {!hasContent && (
                <p style={{ color: 'var(--text-tertiary)' }}>No significant animation patterns detected.</p>
            )}

            {/* Transitions */}
            {data.transitions.length > 0 && (
                <>
                    <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                        CSS Transitions
                    </div>
                    <div className="transitions-grid">
                        {data.transitions.map((t, i) => (
                            <div className="transition-card" key={i}>
                                <div className="transition-prop">{t.property}</div>
                                <div className="transition-meta">
                                    <span>{t.duration}</span>
                                    <span>{t.easing}</span>
                                    <span style={{ color: 'var(--text-accent)' }}>×{t.count}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Transforms */}
            {data.transforms.length > 0 && (
                <div style={{ marginTop: 'var(--space-lg)' }}>
                    <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                        Transform Types
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {data.transforms.map((t, i) => (
                            <span className="font-family-tag" key={i}>
                                {t.type}
                                <span className="font-family-pct">×{t.count}</span>
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* IntersectionObserver */}
            {data.hasIntersectionObserver && (
                <div className="observer-badge">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg> IntersectionObserver detected — scroll-triggered animations likely
                </div>
            )}

            {/* Keyframes */}
            {data.keyframeAnimations.length > 0 && (
                <div className="keyframes-list">
                    <div style={{ width: '100%', fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                        @keyframes
                    </div>
                    {data.keyframeAnimations.map((name, i) => (
                        <span className="keyframe-tag" key={i}>{name}</span>
                    ))}
                </div>
            )}
        </div>
    );
}
