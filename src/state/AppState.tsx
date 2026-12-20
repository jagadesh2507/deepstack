import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { isStorageAvailable, readStored, writeStored } from '../lib/storage'

export type Theme = 'dark' | 'light'
export type Lang = 'en' | 'ta'

export interface RecentQuestion {
  id: string
  at: number
}

interface AppStateValue {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
  lang: Lang
  setLang: (lang: Lang) => void
  bookmarks: string[]
  isBookmarked: (id: string) => boolean
  toggleBookmark: (id: string) => void
  completed: string[]
  isCompleted: (id: string) => boolean
  toggleCompleted: (id: string) => void
  recents: RecentQuestion[]
  addRecent: (id: string) => void
  storageAvailable: boolean
  clearProgress: () => void
}

const AppStateContext = createContext<AppStateValue | null>(null)

const initialTheme = (): Theme => {
  const stored = readStored<Theme | null>('theme', null)
  if (stored === 'dark' || stored === 'light') return stored
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches) return 'light'
  return 'dark'
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(initialTheme)
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = readStored<Lang | null>('lang', null)
    return stored === 'ta' ? 'ta' : 'en'
  })
  const [bookmarks, setBookmarks] = useState<string[]>(() => readStored<string[]>('bookmarks', []))
  const [completed, setCompleted] = useState<string[]>(() => readStored<string[]>('completed', []))
  const [recents, setRecents] = useState<RecentQuestion[]>(() => readStored<RecentQuestion[]>('recents', []))
  const [storageAvailable] = useState<boolean>(isStorageAvailable)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.classList.toggle('light', theme === 'light')
    root.style.colorScheme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    meta?.setAttribute('content', theme === 'dark' ? '#0a0b0d' : '#fbfbfa')
    writeStored('theme', theme)
  }, [theme])

  useEffect(() => {
    writeStored('lang', lang)
    document.documentElement.lang = lang === 'ta' ? 'en' : 'en'
  }, [lang])

  useEffect(() => {
    writeStored('bookmarks', bookmarks)
  }, [bookmarks])

  useEffect(() => {
    writeStored('completed', completed)
  }, [completed])

  useEffect(() => {
    writeStored('recents', recents)
  }, [recents])

  const setTheme = useCallback((next: Theme) => setThemeState(next), [])
  const toggleTheme = useCallback(() => setThemeState((t) => (t === 'dark' ? 'light' : 'dark')), [])
  const setLang = useCallback((next: Lang) => setLangState(next), [])

  const toggleBookmark = useCallback((id: string) => {
    setBookmarks((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]))
  }, [])

  const toggleCompleted = useCallback((id: string) => {
    setCompleted((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]))
  }, [])

  const addRecent = useCallback((id: string) => {
    setRecents((prev) => {
      const next = [{ id, at: Date.now() }, ...prev.filter((r) => r.id !== id)]
      return next.slice(0, 8)
    })
  }, [])

  const clearProgress = useCallback(() => {
    setCompleted([])
    setBookmarks([])
    setRecents([])
  }, [])

  const value = useMemo<AppStateValue>(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      lang,
      setLang,
      bookmarks,
      isBookmarked: (id) => bookmarks.includes(id),
      toggleBookmark,
      completed,
      isCompleted: (id) => completed.includes(id),
      toggleCompleted,
      recents,
      addRecent,
      storageAvailable,
      clearProgress,
    }),
    [theme, setTheme, toggleTheme, lang, setLang, bookmarks, toggleBookmark, completed, toggleCompleted, recents, addRecent, storageAvailable, clearProgress],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState(): AppStateValue {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState must be used inside AppProvider')
  return ctx
}
