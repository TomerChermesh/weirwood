import { useCallback, useSyncExternalStore } from 'react'
import { parseReadUpTo, type ReadUpTo } from '@/lib/spoilers'

const STORAGE_KEY = 'weirwood-read-up-to'
const listeners = new Set<() => void>()
// Used when storage is unavailable (private mode): the choice still holds for this visit.
let memory: { value: ReadUpTo } | null = null

const readStored = (): ReadUpTo => {
  try {
    return parseReadUpTo(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

const current = (): ReadUpTo => (memory ? memory.value : readStored())

const subscribe = (onChange: () => void) => {
  listeners.add(onChange)
  // Keep other tabs in step.
  const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && onChange()
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onStorage)
  }
}

/** The last book the reader has finished (`null`: the shield is off), shared by every page and kept between visits. */
export const useSpoilerShield = (): { readUpTo: ReadUpTo; setReadUpTo: (next: ReadUpTo) => void } => {
  const readUpTo = useSyncExternalStore(subscribe, current, () => null)

  const setReadUpTo = useCallback((next: ReadUpTo) => {
    memory = { value: next }
    try {
      if (next === null) window.localStorage.removeItem(STORAGE_KEY)
      else window.localStorage.setItem(STORAGE_KEY, String(next))
    } catch {
      // Storage unavailable: the in-memory value above covers this visit.
    }
    listeners.forEach((l) => l())
  }, [])

  return { readUpTo, setReadUpTo }
}
