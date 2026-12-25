import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { useId, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

export const buttonVariants = cva(
    [
        'relative inline-flex shrink-0 items-center justify-center gap-2 rounded-v3-sm border font-v3-sans font-medium whitespace-nowrap select-none',
        'transition-[background-color,border-color,color] duration-150 ease-out',
        'data-disabled:cursor-not-allowed data-disabled:opacity-55',
        '[&_svg]:pointer-events-none [&_svg]:shrink-0',
    ],
    {
        variants: {
            variant: {
                primary: 'border-v3-accent bg-v3-accent text-v3-on-accent hover:border-v3-accent-hover hover:bg-v3-accent-hover',
                secondary: 'border-v3-strong bg-transparent text-v3-ink hover:border-v3-ink hover:bg-v3-sunken',
                ghost: 'border-transparent bg-transparent text-v3-ink-secondary hover:bg-v3-sunken hover:text-v3-ink',
                subtle: 'border-transparent bg-v3-accent-subtle text-v3-accent-ink hover:border-v3-accent-ink/30',
                destructive: 'border-v3-danger-line bg-transparent text-v3-danger hover:bg-v3-danger-subtle',
            },
            size: {
                sm: 'h-7 px-2.5 text-v3-small [&_svg]:size-3.5',
                md: 'h-9 px-3.5 text-v3-small [&_svg]:size-4',
                lg: 'h-11 px-5 text-v3-body [&_svg]:size-4.5',
            },
            iconOnly: {
                true: 'px-0',
                false: '',
            },
        },
        compoundVariants: [
            { iconOnly: true, size: 'sm', className: 'w-7' },
            { iconOnly: true, size: 'md', className: 'w-9' },
            { iconOnly: true, size: 'lg', className: 'w-11' },
        ],
        defaultVariants: {
            variant: 'primary',
            size: 'md',
            iconOnly: false,
        },
    },
);

type ButtonProps = ButtonPrimitive.Props &
    Omit<VariantProps<typeof buttonVariants>, 'iconOnly'> & {
        /** Shows a spinner, keeps focus on the button, and announces `loadingLabel` as its name. */
        loading?: boolean;
        loadingLabel?: string;
        children?: ReactNode;
    };

export function Button({ variant, size, loading = false, loadingLabel = 'Working', disabled, className, children, ...props }: ButtonProps) {
    const labelId = useId();

    return (
        <ButtonPrimitive
            data-slot="v3-button"
            disabled={disabled || loading}
            focusableWhenDisabled={loading}
            aria-busy={loading || undefined}
            aria-labelledby={loading ? labelId : undefined}
            className={cn(buttonVariants({ variant, size }), loading && 'data-disabled:cursor-progress data-disabled:opacity-100', className)}
            {...props}
        >
            {loading ? (
                <>
                    <Spinner />
                    <span id={labelId}>{loadingLabel}</span>
                </>
            ) : (
                children
            )}
        </ButtonPrimitive>
    );
}

type IconButtonProps = Omit<ButtonProps, 'loading' | 'loadingLabel'> & {
    /** Icon-only buttons always need an accessible name. */
    label: string;
};

export function IconButton({ variant = 'ghost', size, label, className, ...props }: IconButtonProps) {
    return (
        <ButtonPrimitive
            data-slot="v3-icon-button"
            aria-label={label}
            className={cn(buttonVariants({ variant, size, iconOnly: true }), className)}
            {...props}
        />
    );
}

function Spinner() {
    return (
        <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className="animate-spin"
        >
            <circle
                cx="8"
                cy="8"
                r="6.5"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.25"
                strokeWidth="1.5"
            />
            <path
                d="M8 1.5A6.5 6.5 0 0 1 14.5 8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="square"
            />
        </svg>
    );
}
