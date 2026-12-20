import { useCallback, useEffect, useRef, useState } from 'react'
import { stickyOffset } from '@/utils/scroll'

/**
 * Which of `ids` the reader is in: the last section whose top has passed under the sticky bars (the last one when
 * the page is scrolled to the bottom). `pin` holds a chosen section highlighted while a jump scrolls past others.
 */
export const useActiveSection = (ids: string[]): { active: string | null; pin: (id: string) => void } => {
  const [measured, setMeasured] = useState<string | null>(null)
  const [pinned, setPinned] = useState<string | null>(null)
  const pinTimer = useRef<number | undefined>(undefined)
  const pinnedAt = useRef(0)
  const key = ids.join('|')

  useEffect(() => {
    const list = key ? key.split('|') : []
    if (!list.length) return
    let frame = 0
    const measure = () => {
      frame = 0
      const line = stickyOffset() + 8
      let current = list[0]
      for (const id of list) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = list[list.length - 1]
      setMeasured(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    // Ignore the end of a scroll that was already running when the reader chose a section.
    const onScrollEnd = () => {
      if (performance.now() - pinnedAt.current > 200) setPinned(null)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('scrollend', onScrollEnd)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('scrollend', onScrollEnd)
    }
  }, [key])

  const pin = useCallback((id: string) => {
    setPinned(id)
    pinnedAt.current = performance.now()
    window.clearTimeout(pinTimer.current)
    // Fallback for browsers without `scrollend`.
    pinTimer.current = window.setTimeout(() => setPinned(null), 1500)
  }, [])

  useEffect(() => () => window.clearTimeout(pinTimer.current), [])

  const active = pinned ?? (measured && ids.includes(measured) ? measured : (ids[0] ?? null))
  return { active, pin }
}
