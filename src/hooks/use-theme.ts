import { useCallback, useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'weirwood-theme'
const listeners = new Set<() => void>()
let memoryTheme: Theme | null = null

const readStored = (): Theme | null => {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

const currentTheme = (): Theme =>
  memoryTheme ??
  readStored() ??
  // The brand is ivory on black, so night is the default; parchment is one click away.
  'dark'

export const applyTheme = (theme: Theme = currentTheme()): void => {
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

export const useTheme = (): { theme: Theme; toggle: () => void } => {
  const theme = useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange)
      return () => listeners.delete(onChange)
    },
    currentTheme,
    () => 'dark' as Theme,
  )

  const toggle = useCallback(() => {
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark'
    memoryTheme = next
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Storage can be unavailable (private mode); the toggle still works for this visit.
    }
    applyTheme(next)
    listeners.forEach((l) => l())
  }, [])

  return { theme, toggle }
}
