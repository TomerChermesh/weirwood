import type * as React from 'react'
import { portraitSources } from '@/lib/portraits'
import type { CharacterSummary } from '@/types/lore'
import { cn } from '@/utils/cn'

export interface PortraitProps {
  character: Pick<CharacterSummary, 'name' | 'portrait_url' | 'gender'>
  size?: 'sm' | 'md' | 'lg'
  className?: string
  /** view-transition-name, so the portrait morphs between screens. Must be unique on the page. */
  transitionName?: string
}

const SIZES: Record<NonNullable<PortraitProps['size']>, string> = {
  sm: 'w-12',
  md: 'w-24',
  lg: 'w-44',
}

/** Rendered width of each frame, so the browser picks the right crop. */
const WIDTHS: Record<NonNullable<PortraitProps['size']>, string> = {
  sm: '48px',
  md: '96px',
  lg: '176px',
}

const initials = (name: string): string =>
  name
    .replace(/\b(of|the|I{1,3}|IV|V|VI{0,3})\b/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

/**
 * An arched, gilt frame like a painted miniature, holding the head-and-shoulders crop of the character's portrait.
 * Characters without one show a hooded silhouette with their initials.
 */
export const Portrait: React.FC<PortraitProps> = ({ character, size = 'md', className, transitionName }) => {
  const image = character.portrait_url ? portraitSources(character.portrait_url) : null
  return (
    <figure
      style={transitionName ? { viewTransitionName: transitionName } : undefined}
      className={cn(
        'relative aspect-[3/4] shrink-0 overflow-hidden rounded-t-full border-[3px] border-gold bg-gradient-to-b from-[#5b4a39] to-[#2a2118] shadow-[inset_0_0_0_2px_rgb(0_0_0/0.35),0_4px_14px_-4px_rgb(0_0_0/0.5)]',
        SIZES[size],
        className,
      )}
    >
      {image ? (
        <img
          src={image.src}
          srcSet={image.srcSet}
          sizes={WIDTHS[size]}
          alt={`Portrait of ${character.name}`}
          className="size-full object-cover"
          loading={size === 'lg' ? 'eager' : 'lazy'}
          decoding="async"
        />
      ) : (
        <>
          <svg viewBox="0 0 60 80" className="absolute inset-x-0 bottom-0 w-full text-[#1a140f]/80" aria-hidden>
            {/* Generic hooded figure - an original placeholder, not a likeness of any character. */}
            <path
              fill="currentColor"
              d="M30 14c-9 0-15 7-15 17 0 5 1.5 9 4 12-8 3-14 9-16 17l-1 20h56l-1-20c-2-8-8-14-16-17 2.5-3 4-7 4-12 0-10-6-17-15-17z"
            />
            <ellipse cx="30" cy="32" rx="8" ry="10" fill="#000" opacity="0.35" />
          </svg>
          <span
            className={cn(
              'absolute inset-x-0 top-[22%] text-center font-decorative text-[#e9d9b4]/85',
              size === 'sm' ? 'text-[0.6rem]' : size === 'md' ? 'text-sm' : 'text-2xl',
            )}
            aria-hidden
          >
            {initials(character.name)}
          </span>
          <span className="sr-only">Portrait placeholder for {character.name}</span>
        </>
      )}
    </figure>
  )
}
