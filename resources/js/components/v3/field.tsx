import { Field as FieldPrimitive } from '@base-ui/react/field';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

const controlClassName = [
    'w-full rounded-v3-xs border border-v3-strong bg-v3-elevated px-3 font-v3-sans text-v3-body text-v3-ink',
    'placeholder:text-v3-ink-muted',
    'transition-[border-color] duration-150 hover:border-v3-ink-secondary',
    'focus-visible:border-v3-focus focus-visible:outline-1 focus-visible:outline-offset-0',
    'data-invalid:border-v3-danger data-disabled:cursor-not-allowed data-disabled:bg-v3-sunken data-disabled:text-v3-ink-muted',
].join(' ');

type FieldShellProps = {
    label: string;
    hint?: ReactNode;
    /** Shown in place of the hint and marks the control invalid. */
    error?: string;
    /** Puts the label beside the control on wide screens, for dense settings forms. */
    inline?: boolean;
    disabled?: boolean;
    name?: string;
    className?: string;
    children: ReactNode;
};

function FieldShell({ label, hint, error, inline = false, disabled, name, className, children }: FieldShellProps) {
    return (
        <FieldPrimitive.Root
            name={name}
            disabled={disabled}
            invalid={error ? true : undefined}
            className={cn('grid gap-1.5', inline && 'sm:grid-cols-[10rem_1fr] sm:items-baseline sm:gap-x-6', className)}
        >
            <FieldPrimitive.Label className="text-v3-small font-medium text-v3-ink data-disabled:text-v3-ink-muted">{label}</FieldPrimitive.Label>
            <div className="grid gap-1.5">
                {children}
                {error ? (
                    <FieldPrimitive.Error
                        match
                        className="flex items-center gap-1.5 text-v3-small text-v3-danger"
                    >
                        <span
                            aria-hidden="true"
                            className="size-1.5 rotate-45 bg-current"
                        />
                        {error}
                    </FieldPrimitive.Error>
                ) : hint ? (
                    <FieldPrimitive.Description className="text-v3-small text-v3-ink-muted">{hint}</FieldPrimitive.Description>
                ) : null}
            </div>
        </FieldPrimitive.Root>
    );
}

type InputProps = Omit<FieldShellProps, 'children'> & Omit<FieldPrimitive.Control.Props, 'className' | 'name' | 'disabled'>;

export function Input({ label, hint, error, inline, disabled, name, className, ...props }: InputProps) {
    return (
        <FieldShell
            label={label}
            hint={hint}
            error={error}
            inline={inline}
            disabled={disabled}
            name={name}
            className={className}
        >
            <FieldPrimitive.Control
                className={cn(controlClassName, 'h-9')}
                {...props}
            />
        </FieldShell>
    );
}

type TextareaProps = Omit<FieldShellProps, 'children'> & Omit<ComponentProps<'textarea'>, 'className' | 'name' | 'disabled'>;

export function Textarea({ label, hint, error, inline, disabled, name, className, rows = 4, ...props }: TextareaProps) {
    return (
        <FieldShell
            label={label}
            hint={hint}
            error={error}
            inline={inline}
            disabled={disabled}
            name={name}
            className={className}
        >
            <FieldPrimitive.Control
                render={
                    <textarea
                        rows={rows}
                        {...props}
                    />
                }
                className={cn(controlClassName, 'resize-y py-2 leading-6')}
            />
        </FieldShell>
    );
}
