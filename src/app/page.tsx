'use client';

import { useState, type FormEvent } from 'react';
import type { AnalysisResult } from '@/lib/types';
import ResultsPanel from '@/components/ResultsPanel';

type AppState =
    | { status: 'idle' }
    | { status: 'loading'; step: string }
    | { status: 'error'; message: string }
    | { status: 'done'; data: AnalysisResult };

export default function HomePage() {
    const [url, setUrl] = useState('');
    const [state, setState] = useState<AppState>({ status: 'idle' });

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        // Basic validation
        let targetUrl = url.trim();
        if (!targetUrl) return;

        // Auto-add https if missing
        if (!/^https?:\/\//i.test(targetUrl)) {
            targetUrl = 'https://' + targetUrl;
            setUrl(targetUrl);
        }

        try {
            new URL(targetUrl);
        } catch {
            setState({ status: 'error', message: 'Please enter a valid URL.' });
            return;
        }

        setState({ status: 'loading', step: 'Launching headless browser...' });

        // Simulate progressive loading steps
        const steps = [
            { text: 'Navigating to website...', delay: 2000 },
            { text: 'Analyzing desktop viewport (1440×900)...', delay: 5000 },
            { text: 'Extracting typography system...', delay: 3000 },
            { text: 'Detecting spacing patterns...', delay: 2000 },
            { text: 'Analyzing layout structure...', delay: 2000 },
            { text: 'Scanning motion patterns...', delay: 2000 },
            { text: 'Analyzing mobile viewport (375×812)...', delay: 5000 },
            { text: 'Clustering and finalizing results...', delay: 3000 },
        ];

        let stepIndex = 0;
        const stepInterval = setInterval(() => {
            stepIndex++;
            if (stepIndex < steps.length) {
                setState(prev =>
                    prev.status === 'loading'
                        ? { status: 'loading', step: steps[stepIndex].text }
                        : prev
                );
            }
        }, 3500);

        try {
            const response = await fetch('/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: targetUrl }),
            });

            clearInterval(stepInterval);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `Analysis failed (HTTP ${response.status})`);
            }

            const data: AnalysisResult = await response.json();
            setState({ status: 'done', data });
        } catch (err) {
            clearInterval(stepInterval);
            const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
            setState({ status: 'error', message });
        }
    };

    return (
        <>
            {/* Header */}
            <header className="app-header">
                <div className="app-logo">
                    <div className="logo-wrapper">
                        <div className="logo-inner">
                            <img src="/logo.png" alt="SchemaFinder Logo" className="logo-img" />
                        </div>
                    </div>
                    <h1 className="app-title">SchemaFinder</h1>
                </div>
                <p className="app-subtitle">
                    The design system analyzer
                </p>
                <p className="app-desc">
                    Uncover typography, spacing, layout, and motion patterns.
                </p>
            </header>

            {/* Form */}
            <form className="analysis-form" onSubmit={handleSubmit}>
                <input
                    type="text"
                    className="url-input"
                    placeholder="Enter a URL to analyze (e.g. stripe.com)"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    disabled={state.status === 'loading'}
                />
                <button
                    type="submit"
                    className="analyze-btn"
                    disabled={state.status === 'loading' || !url.trim()}
                >
                    {state.status === 'loading' ? 'Analyzing…' : 'Analyze'}
                </button>
            </form>

            {/* Loading */}
            {state.status === 'loading' && (
                <div className="loading-container">
                    <div className="skeleton-header" />
                    <div className="skeleton-card" />
                    <div className="skeleton-card" />
                    <div className="loading-step">
                        <svg className="spinner-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="12" y1="2" x2="12" y2="6"></line>
                            <line x1="12" y1="18" x2="12" y2="22"></line>
                            <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
                            <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
                            <line x1="2" y1="12" x2="6" y2="12"></line>
                            <line x1="18" y1="12" x2="22" y2="12"></line>
                            <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
                            <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
                        </svg>
                        {state.step}
                    </div>
                </div>
            )}

            {/* Error */}
            {state.status === 'error' && (
                <div className="error-message">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg> {state.message}
                </div>
            )}

            {/* Results */}
            {state.status === 'done' && (
                <ResultsPanel data={state.data} />
            )}
        </>
    );
}
