/** Portraits made for Weirwood live in /portraits as <slug>-{96,192,384}.webp (head and shoulders)
 *  and <slug>-full-{480,960}.webp (the whole painting). The database stores the 384px crop's path. */
const OWN_PORTRAIT = /^\/portraits\/([a-z0-9-]+)-384\.webp$/

/** Bump when portraits are re-cropped or replaced: the files keep their names and are cached for a week. */
export const PORTRAIT_VERSION = 2

export interface PortraitSources {
  src: string
  srcSet?: string
  /** The whole painting, when the portrait is one of ours. */
  full?: { src: string; srcSet: string }
}

export const portraitSources = (url: string): PortraitSources => {
  const slug = OWN_PORTRAIT.exec(url)?.[1]
  if (!slug) return { src: url }
  const base = `/portraits/${slug}`
  const v = `?v=${PORTRAIT_VERSION}`
  return {
    src: `${base}-192.webp${v}`,
    srcSet: `${base}-96.webp${v} 96w, ${base}-192.webp${v} 192w, ${base}-384.webp${v} 384w`,
    full: { src: `${base}-full-480.webp${v}`, srcSet: `${base}-full-480.webp${v} 480w, ${base}-full-960.webp${v} 960w` },
  }
}
