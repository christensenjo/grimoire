import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import { FilePlusIcon, FolderPlusIcon, MoreHorizontalIcon, PencilIcon, ShapesIcon, Trash2Icon } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { TemplatePill, type TemplateKind } from '@/components/v3/badge';
import { buttonVariants, IconButton } from '@/components/v3/button';
import { Callout } from '@/components/v3/callout';
import { FileTree, FileTreeRow } from '@/components/v3/file-tree';
import { Menu, MenuContent, MenuItem, MenuSeparator } from '@/components/v3/menu';
import { Tooltip } from '@/components/v3/tooltip';
import { WikiLinkChip } from '@/components/v3/wiki-link-chip';
import { cn } from '@/lib/utils';

type DemoFile = {
    id: string;
    name: string;
    folder: string | null;
    template?: TemplateKind;
    body: ReactNode;
};

const files: DemoFile[] = [
    {
        id: 'scratchpad',
        name: 'Scratchpad',
        folder: null,
        template: 'scratchpad',
        body: (
            <p>
                Loose thread: who keeps the second key to the <Chip id="archive" />? Ask the table on Friday whether <Chip id="ysolde" /> knew.
            </p>
        ),
    },
    {
        id: 'vael',
        name: 'Vael Marrow',
        folder: 'Settings',
        template: 'world',
        body: (
            <p>
                A drowned continent where the tide archives everything it takes. The old capital, <Chip id="archive" />, sits a mile below the
                waterline and still keeps its hours.
            </p>
        ),
    },
    {
        id: 'ysolde',
        name: 'Ysolde of the Ninth Bell',
        folder: 'Characters',
        template: 'character',
        body: (
            <>
                <p>
                    Last archivist of the <Chip id="archive" />. She rings the ninth bell at low tide, though nobody has told her the bell tower
                    flooded a century ago.
                </p>
                <p>
                    Her ledger cites <Chip id="vael" /> as the source of every entry, and one person who appears nowhere else:{' '}
                    <WikiLinkChip
                        target="The Cartographer"
                        href="#"
                        broken
                    />
                    .
                </p>
            </>
        ),
    },
    {
        id: 'archive',
        name: 'The Sunken Archive',
        folder: 'Locations',
        template: 'location',
        body: (
            <p>
                Twelve stacks, each sealed with tar and brass. <Chip id="ysolde" /> holds the only map of which stacks still keep air.
            </p>
        ),
    },
    {
        id: 'tides',
        name: 'Tide tables, rough',
        folder: 'Locations',
        body: <p>Untyped File. Templates are optional, so most notes start here and gain a type only if they need one.</p>,
    },
];

const byId = new Map(files.map((file) => [file.id, file]));

const excerpts: Record<string, string> = {
    vael: 'A drowned continent where the tide archives everything it takes.',
    ysolde: 'Last archivist of the Sunken Archive. Rings the ninth bell at low tide.',
    archive: 'Twelve stacks, each sealed with tar and brass.',
};

function Chip({ id }: { id: string }) {
    const file = byId.get(id);

    if (!file) {
        return null;
    }

    return (
        <WikiLinkChip
            target={file.name}
            href={`#file-${file.id}`}
            kind={file.template}
            folder={file.folder ?? undefined}
            excerpt={excerpts[id]}
        />
    );
}

const folders = ['Settings', 'Characters', 'Locations'];

function RowActions({ name }: { name: string }) {
    return (
        <Menu>
            <MenuPrimitive.Trigger
                render={
                    <IconButton
                        label={`Actions for ${name}`}
                        size="sm"
                        className="size-6"
                    />
                }
            >
                <MoreHorizontalIcon />
            </MenuPrimitive.Trigger>
            <MenuContent>
                <MenuItem icon={<PencilIcon />}>Rename</MenuItem>
                <MenuItem icon={<ShapesIcon />}>Change Template</MenuItem>
                <MenuSeparator />
                <MenuItem
                    icon={<Trash2Icon />}
                    tone="danger"
                >
                    Delete File
                </MenuItem>
            </MenuContent>
        </Menu>
    );
}

/** The primitives composed into the screen they exist for: a World with its tree and an open File. */
export function WorkspaceDemo() {
    const [selectedId, setSelectedId] = useState('ysolde');
    const [open, setOpen] = useState<Record<string, boolean>>({ Settings: false, Characters: true, Locations: true });
    const selected = byId.get(selectedId) ?? files[0];

    return (
        <div className="grid overflow-hidden rounded-v3-md border border-v3-hairline bg-v3-panel md:grid-cols-[15rem_1fr]">
            <nav
                aria-label="World files"
                className="border-b border-v3-hairline p-2 md:border-r md:border-b-0"
            >
                <div className="flex items-center justify-between px-2 pt-1 pb-2">
                    <p className="font-v3-heading text-v3-lead text-v3-ink">Vael Marrow</p>
                    <div className="flex">
                        <Tooltip content="New File">
                            <IconButton
                                label="New File"
                                size="sm"
                            >
                                <FilePlusIcon />
                            </IconButton>
                        </Tooltip>
                        <Tooltip content="New Folder">
                            <IconButton
                                label="New Folder"
                                size="sm"
                            >
                                <FolderPlusIcon />
                            </IconButton>
                        </Tooltip>
                    </div>
                </div>
                <FileTree aria-label="Vael Marrow">
                    <FileTreeRow
                        type="file"
                        level={1}
                        name="Scratchpad"
                        template="scratchpad"
                        selected={selectedId === 'scratchpad'}
                        onSelect={() => setSelectedId('scratchpad')}
                    />
                    {folders.map((folder) => (
                        <FolderGroup
                            key={folder}
                            folder={folder}
                            expanded={open[folder]}
                            onToggle={() => setOpen((current) => ({ ...current, [folder]: !current[folder] }))}
                            selectedId={selectedId}
                            onSelect={setSelectedId}
                        />
                    ))}
                </FileTree>
            </nav>
            <article
                id={`file-${selected.id}`}
                className="flex min-w-0 flex-col bg-v3-elevated"
            >
                <header className="flex flex-wrap items-center gap-3 border-b border-v3-hairline px-6 py-3 text-v3-caption text-v3-ink-muted">
                    <span>{selected.folder ?? 'World root'}</span>
                    <span aria-hidden="true">/</span>
                    <span className="text-v3-ink-secondary">{selected.name}</span>
                    <span className="ml-auto flex items-center gap-1.5">
                        <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-v3-success"
                        />
                        Saved
                    </span>
                    <Menu>
                        <MenuPrimitive.Trigger className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}>
                            File
                            <MoreHorizontalIcon />
                        </MenuPrimitive.Trigger>
                        <MenuContent align="end">
                            <MenuItem
                                icon={<PencilIcon />}
                                shortcut="F2"
                            >
                                Rename
                            </MenuItem>
                            <MenuItem icon={<ShapesIcon />}>Change Template</MenuItem>
                            <MenuSeparator />
                            <MenuItem
                                icon={<Trash2Icon />}
                                tone="danger"
                            >
                                Delete File
                            </MenuItem>
                        </MenuContent>
                    </Menu>
                </header>
                <div className="grid gap-5 px-6 py-8 md:px-12">
                    <div className="grid gap-3">
                        {selected.template ? <TemplatePill kind={selected.template} /> : null}
                        <h3 className="font-v3-heading text-v3-h2 text-v3-ink">{selected.name}</h3>
                    </div>
                    <div className="grid max-w-[62ch] gap-4 font-v3-serif text-v3-lead text-v3-ink">{selected.body}</div>
                    {selected.id === 'ysolde' ? (
                        <Callout
                            tone="warning"
                            label="Broken Wiki-link"
                            className="max-w-[62ch]"
                        >
                            “The Cartographer” was deleted. The link keeps its text so nothing is lost; recreate the File or remove the link.
                        </Callout>
                    ) : null}
                </div>
            </article>
        </div>
    );
}

function FolderGroup({
    folder,
    expanded,
    onToggle,
    selectedId,
    onSelect,
}: {
    folder: string;
    expanded: boolean;
    onToggle: () => void;
    selectedId: string;
    onSelect: (id: string) => void;
}) {
    return (
        <>
            <FileTreeRow
                type="folder"
                level={1}
                name={folder}
                expanded={expanded}
                onSelect={onToggle}
            />
            {expanded
                ? files
                      .filter((file) => file.folder === folder)
                      .map((file) => (
                          <FileTreeRow
                              key={file.id}
                              type="file"
                              level={2}
                              name={file.name}
                              template={file.template}
                              selected={file.id === selectedId}
                              onSelect={() => onSelect(file.id)}
                              actions={<RowActions name={file.name} />}
                          />
                      ))
                : null}
        </>
    );
}
