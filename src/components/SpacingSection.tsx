'use client';

import type { SpacingResult } from '@/lib/types';

interface SpacingSectionProps {
    data: SpacingResult;
}

export default function SpacingSection({ data }: SpacingSectionProps) {
    if (!data.scale.length) {
        return (
            <div className="section-card">
                <div className="section-header">
                    <h2 className="section-title">Spacing <span className="section-title-accent">System</span></h2>
                </div>
                <p style={{ color: 'var(--text-tertiary)' }}>No spacing patterns detected.</p>
            </div>
        );
    }

    const maxScale = Math.max(...data.scale, 1);

    return (
        <div className="section-card">
            <div className="section-header">
                <h2 className="section-title">
                    Spacing <span className="section-title-accent">Scale</span>
                </h2>
                <span className="section-badge">{data.scale.length} values</span>
            </div>

            {/* Visual scale */}
            <div className="spacing-scale">
                {data.scale.map((val, i) => (
                    <div className="spacing-chip" key={i}>
                        <div
                            className="spacing-box"
                            style={{
                                width: `${Math.max(val * 0.6, 8)}px`,
                                height: `${Math.max(val * 0.6, 8)}px`,
                            }}
                        />
                        <span className="spacing-value">{val}</span>
                    </div>
                ))}
            </div>

            {/* Base detection */}
            {data.base && (
                <div className="spacing-base">
                    ✓ Detected base unit: <strong>{data.base}px grid</strong>
                </div>
            )}

            {/* Breakdown by category */}
            <div className="spacing-details">
                {data.margins.length > 0 && (
                    <div className="spacing-category">
                        <div className="spacing-category-title">Margins</div>
                        <div className="spacing-category-values">
                            {data.margins.slice(0, 10).map((m, i) => (
                                <span className="spacing-val-tag" key={i}>
                                    {m.value}px <span style={{ color: 'var(--text-tertiary)' }}>×{m.count}</span>
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {data.paddings.length > 0 && (
                    <div className="spacing-category">
                        <div className="spacing-category-title">Paddings</div>
                        <div className="spacing-category-values">
                            {data.paddings.slice(0, 10).map((p, i) => (
                                <span className="spacing-val-tag" key={i}>
                                    {p.value}px <span style={{ color: 'var(--text-tertiary)' }}>×{p.count}</span>
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {data.gaps.length > 0 && (
                    <div className="spacing-category">
                        <div className="spacing-category-title">Gaps</div>
                        <div className="spacing-category-values">
                            {data.gaps.slice(0, 10).map((g, i) => (
                                <span className="spacing-val-tag" key={i}>
                                    {g.value}px <span style={{ color: 'var(--text-tertiary)' }}>×{g.count}</span>
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
