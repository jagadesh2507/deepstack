import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Bookmark,
  CheckCircle2,
  ChevronRight,
  LayoutDashboard,
  Library,
  X,
} from 'lucide-react'
import {
  categoriesInGroup,
  categoryById,
  categoryCounts,
  getQuestion,
  groups,
  totalQuestions,
  topicCount,
} from '../data'
import { useAppState } from '../state/AppState'
import { CategoryIcon } from './CategoryIcon'
import { ProgressBar } from './Progress'

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pathname } = useLocation()
  const { bookmarks, completed, storageAvailable } = useAppState()
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())

  useEffect(() => {
    onClose()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    const parts = pathname.split('/').filter(Boolean)
    if (parts[0] === 'category') {
      const category = categoryById.get(parts[1])
      if (category) {
        setExpandedGroups((prev) => new Set(prev).add(category.group))
        if (parts[2] === 'topic') {
          setExpandedCategories((prev) => new Set(prev).add(category.id))
        }
      }
    }
    if (parts[0] === 'question') {
      const question = getQuestion(parts[1])
      if (question) {
        const category = categoryById.get(question.category)
        if (category) {
          setExpandedGroups((prev) => new Set(prev).add(category.group))
          setExpandedCategories((prev) => new Set(prev).add(category.id))
        }
      }
    }
  }, [pathname])

  const groupTotals = useMemo(() => {
    const map = new Map<string, number>()
    for (const group of groups) {
      const total = categoriesInGroup(group.id).reduce((sum, cat) => sum + (categoryCounts.get(cat.id) ?? 0), 0)
      map.set(group.id, total)
    }
    return map
  }, [])

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleCategory = (id: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const activeCategory = pathname.startsWith('/category/') ? pathname.split('/')[2] : undefined
  const activeTopic = pathname.includes('/topic/') ? pathname.split('/')[4] : undefined
  const completedPct = totalQuestions ? Math.round((completed.length / totalQuestions) * 100) : 0

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[276px] flex-col border-r border-hairline bg-surface transition-transform duration-200 ease-out lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Main navigation"
      >
        <div className="flex h-14 items-center justify-between border-b border-hairline px-4">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Deepstack home">
            <span className="grid h-7 w-7 place-items-center rounded-[7px] border border-accent/30 bg-accent-soft">
              <span className="font-mono text-[13px] font-bold text-accent-strong">D</span>
            </span>
            <span className="text-[14.5px] font-semibold tracking-[-0.02em] text-ink">deepstack</span>
            <span className="ml-0.5 rounded border border-line px-1 py-px font-mono text-[9px] uppercase tracking-wider text-faint">
              beta
            </span>
          </Link>
          <button type="button" onClick={onClose} className="btn-icon lg:hidden" aria-label="Close navigation">
            <X size={16} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-3">
          <div className="space-y-0.5">
            <Link to="/" className="nav-item" data-active={pathname === '/'}>
              <LayoutDashboard size={15.5} />
              <span>Dashboard</span>
            </Link>
            <Link to="/technologies" className="nav-item" data-active={pathname === '/technologies'}>
              <Library size={15.5} />
              <span>All Technologies</span>
            </Link>
          </div>

          <div className="my-3 h-px bg-hairline" />
          <div className="mb-1 flex items-center justify-between px-2.5">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-faint">Library</span>
            <span className="font-mono text-[10px] text-faint/70">{totalQuestions}</span>
          </div>

          <div className="space-y-0.5">
            {groups.map((group) => {
              const isOpen = expandedGroups.has(group.id)
              const cats = categoriesInGroup(group.id)
              const count = groupTotals.get(group.id) ?? 0
              return (
                <div key={group.id}>
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center gap-1.5 rounded-lg px-2.5 py-[7px] text-left text-[12.5px] font-medium text-muted transition-colors hover:bg-raised hover:text-ink"
                  >
                    <ChevronRight
                      size={13}
                      className={`shrink-0 text-faint transition-transform ${isOpen ? 'rotate-90' : ''}`}
                    />
                    <span className="flex-1 truncate">{group.name}</span>
                    <span className={`font-mono text-[10px] ${count === 0 ? 'text-faint/40' : 'text-faint'}`}>
                      {count}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="mb-1 ml-[13px] border-l border-hairline pl-1.5">
                      {cats.map((category) => {
                        const catCount = categoryCounts.get(category.id) ?? 0
                        const isActiveCat = activeCategory === category.id && !activeTopic
                        const catOpen = expandedCategories.has(category.id)
                        const hasTopics = category.topics.length > 0
                        return (
                          <div key={category.id}>
                            <div
                              className="flex items-center rounded-lg"
                              data-active={isActiveCat}
                              style={isActiveCat ? { background: 'var(--accent-soft)' } : undefined}
                            >
                              <Link
                                to={`/category/${category.id}`}
                                className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-[6px] text-[12.5px] transition-colors ${
                                  isActiveCat ? 'font-medium text-accent-strong' : 'text-muted hover:text-ink'
                                }`}
                              >
                                <CategoryIcon name={category.icon} size={13.5} className="shrink-0 opacity-80" />
                                <span className="flex-1 truncate">{category.name}</span>
                                {catCount > 0 ? (
                                  <span className="font-mono text-[10px] text-faint">{catCount}</span>
                                ) : (
                                  <span className="rounded border border-line px-1 py-px text-[8.5px] uppercase tracking-wide text-faint/70">
                                    soon
                                  </span>
                                )}
                              </Link>
                              {hasTopics && (
                                <button
                                  type="button"
                                  onClick={() => toggleCategory(category.id)}
                                  className="mr-1 grid h-6 w-6 shrink-0 place-items-center rounded text-faint hover:bg-raised hover:text-ink"
                                  aria-label={`${catOpen ? 'Collapse' : 'Expand'} ${category.name} topics`}
                                  aria-expanded={catOpen}
                                >
                                  <ChevronRight size={12} className={`transition-transform ${catOpen ? 'rotate-90' : ''}`} />
                                </button>
                              )}
                            </div>

                            {catOpen && (
                              <div className="mb-1 ml-3 border-l border-hairline pl-2">
                                {category.topics.map((topic) => {
                                  const countForTopic = topicCount(category.id, topic.id)
                                  const isActiveTopic = activeTopic === topic.id && activeCategory === category.id
                                  return (
                                    <Link
                                      key={topic.id}
                                      to={`/category/${category.id}/topic/${topic.id}`}
                                      className={`flex items-center gap-2 rounded-md px-2 py-[5px] text-[11.5px] transition-colors ${
                                        isActiveTopic
                                          ? 'bg-accent-soft font-medium text-accent-strong'
                                          : countForTopic === 0
                                            ? 'text-faint/60 hover:text-muted'
                                            : 'text-muted hover:bg-raised hover:text-ink'
                                      }`}
                                    >
                                      <span className="flex-1 truncate">{topic.name}</span>
                                      <span className="font-mono text-[9.5px] text-faint/70">{countForTopic || '·'}</span>
                                    </Link>
                                  )
                                })}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div className="my-3 h-px bg-hairline" />
          <div className="space-y-0.5">
            <Link to="/bookmarks" className="nav-item" data-active={pathname === '/bookmarks'}>
              <Bookmark size={15.5} />
              <span className="flex-1">Bookmarks</span>
              {bookmarks.length > 0 && <span className="font-mono text-[10px] text-faint">{bookmarks.length}</span>}
            </Link>
            <Link to="/completed" className="nav-item" data-active={pathname === '/completed'}>
              <CheckCircle2 size={15.5} />
              <span className="flex-1">Completed Questions</span>
              {completed.length > 0 && <span className="font-mono text-[10px] text-faint">{completed.length}</span>}
            </Link>
          </div>
        </nav>

        <div className="border-t border-hairline p-3">
          <div className="rounded-lg border border-line bg-canvas/60 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-medium text-ink">Your progress</span>
              <span className="font-mono text-[10.5px] text-faint">{completedPct}%</span>
            </div>
            <ProgressBar value={completed.length} total={totalQuestions} className="mt-2" />
            <div className="mt-2 flex items-center justify-between text-[10.5px] text-faint">
              <span>
                {completed.length} / {totalQuestions} complete
              </span>
              <Link to="/completed" className="text-accent hover:underline">
                Review
              </Link>
            </div>
          </div>
          {!storageAvailable && (
            <p className="mt-2 px-1 text-[10.5px] leading-relaxed text-amber-600 dark:text-amber-400">
              Storage is unavailable. Progress will reset when you reload.
            </p>
          )}
        </div>
      </aside>
    </>
  )
}
