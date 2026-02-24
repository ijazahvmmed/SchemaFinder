import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'SchemaFinder — Design System Analyzer',
    description: 'Reverse-engineer any website\'s design system: typography, spacing, layout, and motion patterns. Analyze desktop and mobile viewports independently.',
    keywords: ['design system', 'typography', 'spacing', 'layout', 'animation', 'analyzer', 'reverse engineer'],
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>
                <div className="app-container">
                    {children}
                </div>
            </body>
        </html>
    );
}
