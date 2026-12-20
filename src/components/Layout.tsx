import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { SearchDialog } from './SearchDialog'
import { totalQuestions } from '../data'
import { useAppState } from '../state/AppState'

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { pathname } = useLocation()
  const { completed, bookmarks } = useAppState()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable === true

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen((open) => !open)
        return
      }
      if (event.key === '/' && !typing && !searchOpen) {
        event.preventDefault()
        setSearchOpen(true)
        return
      }
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [searchOpen])

  return (
    <div className="min-h-screen bg-canvas">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:text-ink focus:shadow-pop"
      >
        Skip to content
      </a>

      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-[276px]">
        <Topbar onOpenSearch={() => setSearchOpen(true)} onOpenMenu={() => setMenuOpen(true)} />

        <main id="main-content" className="mx-auto w-full max-w-shell flex-1 px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
          <Outlet />
        </main>

        <footer className="border-t border-hairline">
          <div className="mx-auto flex w-full max-w-shell flex-col gap-3 px-4 py-6 text-[11.5px] text-faint sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium text-muted">deepstack</span>
              <span aria-hidden>·</span>
              <span>{totalQuestions} questions</span>
              <span aria-hidden>·</span>
              <span>
                {completed.length} completed, {bookmarks.length} bookmarked
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/technologies" className="hover:text-ink">
                Technologies
              </Link>
              <Link to="/browse" className="hover:text-ink">
                Browse
              </Link>
              <span className="hidden sm:inline">Local-first. No account required.</span>
            </div>
          </div>
        </footer>
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}
