import { Link, useLocation } from 'react-router-dom'
import { ChevronRight, Menu, Moon, Search, Sun } from 'lucide-react'
import { categoryById, getQuestion, topicLabel } from '../data'
import { useAppState } from '../state/AppState'

interface Crumb {
  label: string
  to?: string
}

function useBreadcrumbs(): Crumb[] {
  const { pathname } = useLocation()
  const parts = pathname.split('/').filter(Boolean)

  if (parts.length === 0) return [{ label: 'Dashboard' }]

  const crumbs: Crumb[] = [{ label: 'Dashboard', to: '/' }]

  if (parts[0] === 'technologies') crumbs.push({ label: 'All Technologies' })
  else if (parts[0] === 'browse') crumbs.push({ label: 'Browse questions' })
  else if (parts[0] === 'bookmarks') crumbs.push({ label: 'Bookmarks' })
  else if (parts[0] === 'completed') crumbs.push({ label: 'Completed questions' })
  else if (parts[0] === 'category') {
    const category = categoryById.get(parts[1])
    if (category) {
      crumbs.push({ label: category.name, to: `/category/${category.id}` })
      if (parts[2] === 'topic') {
        crumbs.push({ label: topicLabel(category.id, parts[3]) })
      }
    }
  } else if (parts[0] === 'question') {
    const question = getQuestion(parts[1])
    if (question) {
      const category = categoryById.get(question.category)
      if (category) {
        crumbs.push({ label: category.name, to: `/category/${category.id}` })
        crumbs.push({
          label: topicLabel(question.category, question.topic),
          to: `/category/${question.category}/topic/${question.topic}`,
        })
      }
      crumbs.push({ label: question.title })
    } else {
      crumbs.push({ label: 'Question' })
    }
  } else {
    crumbs.push({ label: 'Not found' })
  }

  return crumbs
}

export function Topbar({ onOpenSearch, onOpenMenu }: { onOpenSearch: () => void; onOpenMenu: () => void }) {
  const crumbs = useBreadcrumbs()
  const { theme, toggleTheme, lang, setLang } = useAppState()

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-shell items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
        <button type="button" onClick={onOpenMenu} className="btn-icon lg:hidden" aria-label="Open navigation">
          <Menu size={17} />
        </button>

        <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
          <ol className="flex items-center gap-1.5 overflow-hidden text-[12px]">
            {crumbs.map((crumb, index) => {
              const isLast = index === crumbs.length - 1
              return (
                <li key={`${crumb.label}-${index}`} className={`flex min-w-0 items-center gap-1.5 ${isLast ? 'min-w-0' : 'shrink-0'}`}>
                  {index > 0 && <ChevronRight size={12} className="shrink-0 text-faint/50" aria-hidden />}
                  {crumb.to && !isLast ? (
                    <Link
                      to={crumb.to}
                      className={`truncate transition-colors hover:text-ink ${index === 0 ? 'hidden sm:inline text-faint' : 'text-faint'}`}
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      className={`truncate ${isLast ? 'font-medium text-ink' : 'hidden text-faint sm:inline'}`}
                      aria-current={isLast ? 'page' : undefined}
                      title={crumb.label}
                    >
                      {crumb.label}
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        </nav>

        <button
          type="button"
          onClick={onOpenSearch}
          className="hidden h-8 w-[220px] items-center gap-2 rounded-lg border border-line bg-surface px-2.5 text-left text-[12px] text-faint transition-colors hover:border-line hover:bg-raised sm:flex xl:w-[260px]"
          aria-label="Search questions"
        >
          <Search size={14} className="shrink-0" />
          <span className="flex-1 truncate">Search questions…</span>
          <span className="kbd">⌘K</span>
        </button>

        <button type="button" onClick={onOpenSearch} className="btn-icon sm:hidden" aria-label="Search questions">
          <Search size={17} />
        </button>

        <div
          className="flex shrink-0 items-center rounded-lg border border-line bg-surface p-0.5"
          role="group"
          aria-label="Content language"
        >
          <button
            type="button"
            onClick={() => setLang('en')}
            aria-pressed={lang === 'en'}
            className={`rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
              lang === 'en' ? 'bg-raised text-ink' : 'text-faint hover:text-muted'
            }`}
            title="English"
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang('ta')}
            aria-pressed={lang === 'ta'}
            className={`rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
              lang === 'ta' ? 'bg-raised text-ink' : 'text-faint hover:text-muted'
            }`}
            title="Tanglish (Tamil + English)"
          >
            த
          </button>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="btn-icon"
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  )
}
