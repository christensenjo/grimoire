import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * tailwind-merge only knows Tailwind's default theme, so it would read the custom v3 sizes
 * (`text-v3-small`) as colors and drop them when a color class follows. Register the v3 scales.
 */
const twMerge = extendTailwindMerge({
    extend: {
        theme: {
            text: ['v3-caption', 'v3-small', 'v3-body', 'v3-lead', 'v3-h4', 'v3-h3', 'v3-h2', 'v3-h1', 'v3-display'],
            radius: ['v3-xs', 'v3-sm', 'v3-md'],
            shadow: ['v3-overlay'],
            font: ['v3-sans', 'v3-serif', 'v3-blackletter', 'v3-heading'],
        },
    },
});

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}
