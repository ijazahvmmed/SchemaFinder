// ============================================================
// types.ts — Shared type definitions for the design system analysis
// ============================================================

// ——— Typography ———
export interface TypographyLevel {
    label: string;               // Inferred label: "H1", "H2", "Body", etc.
    fontFamily: string;
    fontSize: number;            // px
    fontWeight: number;          // numeric (400, 700, etc.)
    lineHeight: number;          // raw px value
    lineHeightRatio: number;     // lineHeight / fontSize
    letterSpacing: number;       // px
    letterTightness: number;     // letterSpacing / fontSize
    sampleCount: number;         // How many elements matched this level
    avgWidth: number;            // Average rendered text box width
    avgHeight: number;           // Average rendered text box height
}

export interface TypographyResult {
    levels: TypographyLevel[];
    fontFamilies: { family: string; count: number; percentage: number }[];
}

// ——— Spacing ———
export interface SpacingResult {
    scale: number[];             // Detected spacing scale values (sorted)
    base: number | null;         // Detected base unit (4, 8, etc.) or null
    margins: { value: number; count: number }[];
    paddings: { value: number; count: number }[];
    gaps: { value: number; count: number }[];
}

// ——— Layout ———
export interface ContainerPattern {
    maxWidth: number;
    count: number;
}

export interface LayoutResult {
    flexCount: number;
    gridCount: number;
    containers: ContainerPattern[];
    multiColumnCount: number;          // Elements with >1 column children
    stackedCount: number;              // Single column (flex-direction: column)
    dominantLayout: 'flex' | 'grid' | 'mixed';
}

// ——— Animations ———
export interface TransitionPattern {
    property: string;
    duration: string;
    easing: string;
    count: number;
}

export interface TransformPattern {
    type: string;       // translateX, translateY, scale, rotate, etc.
    count: number;
}

export interface AnimationResult {
    transitions: TransitionPattern[];
    transforms: TransformPattern[];
    hasIntersectionObserver: boolean;
    keyframeAnimations: string[];      // Names of detected @keyframes
    motionSummary: string;             // Human-readable summary
}

// ——— Combined ———
export interface ViewportAnalysis {
    typography: TypographyResult;
    spacing: SpacingResult;
    layout: LayoutResult;
    animations: AnimationResult;
}

export interface AnalysisResult {
    url: string;
    analyzedAt: string;
    desktop: ViewportAnalysis;
    mobile: ViewportAnalysis;
}
