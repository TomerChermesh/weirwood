import { motion } from 'motion/react'
import type * as React from 'react'
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion'
import { portraitSources } from '@/lib/portraits'

export interface PortraitPaintingProps {
  name: string
  portraitUrl: string | null
}

/** The whole painting of a character, hung in a gilt frame. Renders nothing when we only have a crop or no art. */
export const PortraitPainting: React.FC<PortraitPaintingProps> = ({ name, portraitUrl }) => {
  const reduced = usePrefersReducedMotion()
  const full = portraitUrl ? portraitSources(portraitUrl).full : undefined
  if (!full) return null
  return (
    <motion.figure
      initial={reduced ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="rounded-md border-[3px] border-gold bg-[#2a2118] p-1.5 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.7)]"
    >
      <img
        src={full.src}
        srcSet={full.srcSet}
        sizes="(min-width: 1024px) 22rem, 100vw"
        width={480}
        height={640}
        alt={`${name}, painted for Weirwood`}
        className="block h-auto w-full rounded-sm"
        loading="lazy"
        decoding="async"
      />
      <figcaption className="mt-2 mb-0.5 text-center text-xs text-muted-foreground italic">Painted for Weirwood</figcaption>
    </motion.figure>
  )
}
