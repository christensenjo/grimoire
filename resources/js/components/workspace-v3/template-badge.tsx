import { Check, ChevronDown } from 'lucide-react';

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

import { useStudio } from './studio-context';
import { TemplateGlyph } from './template-glyph';
import { type TemplateSlug } from './types';

/**
 * The active File's Template as an editable pill. Templates are optional and
 * additive, so "No Template" is always a first-class choice.
 */
export function TemplateBadge({ className }: { className?: string }) {
    const { activeFile, templates, templateFor, actions } = useStudio();

    if (!activeFile) {
        return null;
    }

    const template = templateFor(activeFile.templateSlug);
    const choose = (slug: TemplateSlug | null) => actions.changeFileTemplate(activeFile.id, slug);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                className={cn(
                    'inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-1 focus-visible:ring-(--st-accent-line)',
                    template
                        ? 'border-(--st-accent-line) bg-(--st-accent-soft) text-(--st-accent-text) hover:bg-(--st-accent-soft)/80'
                        : 'border-dashed border-(--st-hairline-strong) text-(--st-ink-muted) hover:text-(--st-ink)',
                    className,
                )}
                aria-label={template ? `Template: ${template.name}. Change Template` : 'Add a Template'}
            >
                {template ? <TemplateGlyph slug={template.slug} /> : null}
                {template ? template.name : 'No Template'}
                <ChevronDown
                    className="size-3 opacity-60"
                    aria-hidden="true"
                />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                className="w-60"
            >
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Template for this File</DropdownMenuLabel>
                    {templates.map((option) => (
                        <DropdownMenuItem
                            key={option.slug}
                            onClick={() => choose(option.slug)}
                        >
                            <TemplateGlyph slug={option.slug} />
                            <span className="flex-1">{option.name}</span>
                            {option.availability === 'demo' ? (
                                <span className="text-[10px] tracking-wider text-muted-foreground uppercase">Demo</span>
                            ) : null}
                            {option.slug === activeFile.templateSlug ? (
                                <Check
                                    className="size-3.5"
                                    aria-hidden="true"
                                />
                            ) : null}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => choose(null)}>
                    <span className="flex-1">No Template</span>
                    {activeFile.templateSlug === null ? (
                        <Check
                            className="size-3.5"
                            aria-hidden="true"
                        />
                    ) : null}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
