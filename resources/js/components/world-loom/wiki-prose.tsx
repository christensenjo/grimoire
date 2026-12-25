import { cn } from '@/lib/utils';

import { tokenizeContent, ghostKey } from './wiki-links';
import { useWorldLoom } from './world-loom-context';

const linkClass =
    'cursor-pointer rounded-[2px] text-(--loom-ink) underline decoration-(--loom-rule-strong) decoration-1 underline-offset-[3px] transition-colors hover:text-(--loom-accent) hover:decoration-(--loom-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--loom-accent)';

/**
 * Renders File markdown prose with live Wiki-links. `[[file:42]]` shows the target File's
 * current name (so renames never break it); `[[Name]]` shows as an Unwritten Mention.
 */
export function WikiProse({ content, dropCap = false, className }: { content: string; dropCap?: boolean; className?: string }) {
    const { derived, actions } = useWorldLoom();
    const paragraphs = content.split(/\n{2,}/).filter((paragraph) => paragraph.trim() !== '');

    return (
        <div className={cn('flex flex-col gap-3 text-[15px] leading-relaxed', className)}>
            {paragraphs.map((paragraph, paragraphIndex) => (
                <p key={paragraphIndex}>
                    {tokenizeContent(paragraph).map((segment, index) => {
                        if (segment.type === 'text') {
                            if (dropCap && paragraphIndex === 0 && index === 0) {
                                const [initial, ...rest] = Array.from(segment.text);

                                return (
                                    <span key={index}>
                                        <span className="float-left mt-1 mr-2 font-title text-[3.1rem] leading-[0.8] text-(--loom-accent)">
                                            {initial}
                                        </span>
                                        {rest.join('')}
                                    </span>
                                );
                            }

                            return <span key={index}>{segment.text}</span>;
                        }

                        if (segment.type === 'link') {
                            const target = derived.fileById.get(segment.fileId);

                            return target ? (
                                <button
                                    key={index}
                                    type="button"
                                    className={linkClass}
                                    onClick={() => actions.select({ kind: 'file', fileId: target.id })}
                                >
                                    {target.name}
                                </button>
                            ) : (
                                <span
                                    key={index}
                                    className="text-(--loom-muted) line-through"
                                    title="This File was deleted"
                                >
                                    missing File
                                </span>
                            );
                        }

                        return (
                            <button
                                key={index}
                                type="button"
                                className="cursor-pointer rounded-[2px] font-serif text-[1.08em] text-(--loom-accent) italic underline decoration-(--loom-accent)/60 decoration-dashed decoration-1 underline-offset-[3px] hover:decoration-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--loom-accent)"
                                title="Unwritten: no File yet"
                                onClick={() => actions.select({ kind: 'ghost', key: ghostKey(segment.name) })}
                            >
                                {segment.name}
                            </button>
                        );
                    })}
                </p>
            ))}
        </div>
    );
}
