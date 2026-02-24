'use client';

import type { LayoutResult } from '@/lib/types';

interface LayoutSectionProps {
    data: LayoutResult;
}

export default function LayoutSection({ data }: LayoutSectionProps) {
    const maxContainerWidth = data.containers.length > 0
        ? Math.max(...data.containers.map(c => c.maxWidth))
        : 1;

    return (
        <div className="section-card">
            <div className="section-header">
                <h2 className="section-title">
                    Layout <span className="section-title-accent">System</span>
                </h2>
                <span className="section-badge">{data.dominantLayout}</span>
            </div>

            {/* Stats grid */}
            <div className="layout-stats">
                <div className="layout-stat">
                    <div className="stat-value">{data.flexCount}</div>
                    <div className="stat-label">Flex Containers</div>
                </div>
                <div className="layout-stat">
                    <div className="stat-value">{data.gridCount}</div>
                    <div className="stat-label">Grid Containers</div>
                </div>
                <div className="layout-stat">
                    <div className="stat-value">{data.multiColumnCount}</div>
                    <div className="stat-label">Multi-Column</div>
                </div>
                <div className="layout-stat">
                    <div className="stat-value">{data.stackedCount}</div>
                    <div className="stat-label">Stacked (Column)</div>
                </div>
            </div>

            {/* Container patterns */}
            {data.containers.length > 0 && (
                <div className="container-patterns">
                    <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                        Container Max-Widths
                    </div>
                    {data.containers.map((c, i) => (
                        <div className="container-row" key={i}>
                            <span style={{ width: '80px', flexShrink: 0 }}>{c.maxWidth}px</span>
                            <div
                                className="container-bar"
                                style={{ width: `${(c.maxWidth / maxContainerWidth) * 100}%`, minWidth: '20px' }}
                            />
                            <span style={{ color: 'var(--text-tertiary)', fontSize: 'var(--text-xs)' }}>×{c.count}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
