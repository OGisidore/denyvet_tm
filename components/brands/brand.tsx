
export const BrandMark = ({ className }: { className?: string }) => {
    return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
            <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.3" />
            <path d="M3.9 12h16.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="8.1" cy="15.4" r="1.5" fill="currentColor" />
            <circle cx="15.9" cy="15.4" r="1.5" fill="currentColor" />
        </svg>
    );
}

export const Sparkle = ({ className }: { className?: string }) => {
    return (
        <svg viewBox="0 0 12 12" fill="none" aria-hidden="true" className={className}>
            <path
                d="M6 1.5v9M2.1 3.75l7.8 4.5M9.9 3.75l-7.8 4.5"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeLinecap="round"
            />
        </svg>
    );
}

export const focusRing =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
export const ease = "ease-[var(--ease-custom)] duration-[var(--duration)]";
