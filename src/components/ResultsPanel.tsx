'use client';

import { useState } from 'react';
import type { AnalysisResult, ViewportAnalysis } from '@/lib/types';
import TypographySection from './TypographySection';
import SpacingSection from './SpacingSection';
import LayoutSection from './LayoutSection';
import AnimationSection from './AnimationSection';
import CopyButton from './CopyButton';

interface ResultsPanelProps {
    data: AnalysisResult;
}

function generateTypographyTokens(data: ViewportAnalysis): string {
    const lines = ['/* Typography Tokens */\n:root {'];
    data.typography.levels.forEach(level => {
        const slug = level.label.toLowerCase().replace(/\s+/g, '-');
        lines.push(`  --font-size-${slug}: ${level.fontSize}px;`);
        lines.push(`  --font-weight-${slug}: ${level.fontWeight};`);
        lines.push(`  --line-height-${slug}: ${level.lineHeightRatio};`);
        lines.push(`  --letter-spacing-${slug}: ${level.letterSpacing}px;`);
        lines.push('');
    });

    // Add spacing tokens
    lines.push('  /* Spacing Scale */');
    data.spacing.scale.forEach((val, i) => {
        lines.push(`  --space-${i + 1}: ${val}px;`);
    });
    lines.push('}');
    return lines.join('\n');
}

export default function ResultsPanel({ data }: ResultsPanelProps) {
    const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
    const currentData: ViewportAnalysis = viewport === 'desktop' ? data.desktop : data.mobile;

    return (
        <div>
            {/* URL and timestamp */}
            <div style={{
                textAlign: 'center',
                marginBottom: 'var(--space-lg)',
                color: 'var(--text-tertiary)',
                fontSize: 'var(--text-sm)',
                fontFamily: 'var(--font-mono)',
            }}>
                Analyzed: <span style={{ color: 'var(--text-secondary)' }}>{data.url}</span>
                <br />
                {new Date(data.analyzedAt).toLocaleString()}
            </div>

            {/* Viewport toggle */}
            <div className="viewport-toggle">
                <button
                    className={`viewport-btn ${viewport === 'desktop' ? 'active' : ''}`}
                    onClick={() => setViewport('desktop')}
                >
                    <svg className="viewport-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg> Desktop
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>1440×900</span>
                </button>
                <button
                    className={`viewport-btn ${viewport === 'mobile' ? 'active' : ''}`}
                    onClick={() => setViewport('mobile')}
                >
                    <svg className="viewport-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg> Mobile
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>375×812</span>
                </button>
            </div>

            {/* Sections */}
            <div className="results-grid">
                <TypographySection data={currentData.typography} />
                <SpacingSection data={currentData.spacing} />
                <LayoutSection data={currentData.layout} />
                <AnimationSection data={currentData.animations} />
            </div>

            {/* Action bar */}
            <div className="action-bar">
                <CopyButton
                    text={JSON.stringify(data, null, 2)}
                    label="Copy Full JSON"
                    className="action-btn"
                />
                <CopyButton
                    text={JSON.stringify(viewport === 'desktop' ? data.desktop : data.mobile, null, 2)}
                    label={`Copy ${viewport === 'desktop' ? 'Desktop' : 'Mobile'} JSON`}
                    className="action-btn"
                />
                <CopyButton
                    text={generateTypographyTokens(currentData)}
                    label="Copy Design Tokens"
                    className="action-btn"
                />
            </div>
        </div>
    );
}
