import { useId } from 'react';

import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

import { ATLAS_SECTORS } from './layout';
import { KIND_LABELS, TemplateGlyph } from './template-glyph';
import { SHIPPED_TEMPLATE_SLUGS, type LoomFile, type LoomFolder, type TemplateSlug } from './types';

const TEMPLATE_CHOICES = ATLAS_SECTORS.filter((kind) => kind !== 'untyped') as TemplateSlug[];

/** Suggests the Folder that already holds the most Files of this Template. */
export function suggestFolderId(files: LoomFile[], templateSlug: TemplateSlug | null): number | null {
    if (templateSlug === null) {
        return null;
    }

    const counts = new Map<number, number>();

    for (const file of files) {
        if (file.template?.slug === templateSlug && file.folderId !== null) {
            counts.set(file.folderId, (counts.get(file.folderId) ?? 0) + 1);
        }
    }

    return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export function TemplatePicker({ value, onChange }: { value: TemplateSlug | null; onChange: (value: TemplateSlug | null) => void }) {
    const labelId = useId();

    return (
        <div className="flex flex-col gap-2">
            <span
                id={labelId}
                className="text-xs font-medium tracking-[0.14em] text-(--loom-muted) uppercase"
            >
                Template <span className="tracking-normal normal-case">(optional)</span>
            </span>
            <ToggleGroup
                aria-labelledby={labelId}
                value={[value ?? 'none']}
                onValueChange={(next) => {
                    const picked = next[0];

                    if (picked !== undefined) {
                        onChange(picked === 'none' ? null : (picked as TemplateSlug));
                    }
                }}
                spacing={1}
                className="flex-wrap"
            >
                <ToggleGroupItem
                    value="none"
                    size="sm"
                    className="loom-chip"
                >
                    <TemplateGlyph kind="untyped" />
                    None
                </ToggleGroupItem>
                {TEMPLATE_CHOICES.map((slug) => (
                    <ToggleGroupItem
                        key={slug}
                        value={slug}
                        size="sm"
                        className="loom-chip"
                        title={SHIPPED_TEMPLATE_SLUGS.has(slug) ? undefined : 'Planned Template: not seeded in Grimoire yet'}
                    >
                        <TemplateGlyph kind={slug === 'world' ? 'untyped' : slug} />
                        {KIND_LABELS[slug === 'world' ? 'untyped' : slug]}
                        {SHIPPED_TEMPLATE_SLUGS.has(slug) ? null : <span className="text-[10px] text-(--loom-muted)">planned</span>}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </div>
    );
}

export function FolderSelect({
    folders,
    value,
    onChange,
}: {
    folders: LoomFolder[];
    value: number | null;
    onChange: (value: number | null) => void;
}) {
    const id = useId();

    return (
        <div className="flex flex-col gap-2">
            <Label
                htmlFor={id}
                className="text-xs font-medium tracking-[0.14em] text-(--loom-muted) uppercase"
            >
                Folder
            </Label>
            <NativeSelect
                id={id}
                value={value === null ? '' : String(value)}
                onChange={(event) => onChange(event.target.value === '' ? null : Number(event.target.value))}
                className="border-(--loom-rule-strong) bg-(--loom-raised) dark:bg-(--loom-raised)"
            >
                <option value="">World root</option>
                {folders
                    .filter((folder) => !folder.isImagesFolder)
                    .map((folder) => (
                        <option
                            key={folder.id}
                            value={folder.id}
                        >
                            {folder.name}
                        </option>
                    ))}
            </NativeSelect>
        </div>
    );
}
