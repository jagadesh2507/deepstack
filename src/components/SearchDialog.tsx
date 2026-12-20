import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, CornerDownLeft, Search, X } from 'lucide-react'
import { searchQuestions } from '../lib/search'
import { categoryById, topicLabel } from '../data'
import { DifficultyBadge } from './Badges'

const suggestions = ['async await', 'index', 'closure', 'JWT', 'useEffect', 'deadlock', 'CAP theorem']

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  const results = useMemo(() => searchQuestions(query, 9), [query])

  useEffect(() => {
    if (!open) return
    setActive(0)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30)
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(timer)
      document.body.style.overflow = original
    }
  }, [open])

  useEffect(() => {
    setActive(0)
  }, [query])

  if (!open) return null

  const select = (id: string) => {
    onClose()
    setQuery('')
    navigate(`/question/${id}`)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((index) => Math.min(index + 1, Math.max(0, results.length - 1)))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((index) => Math.max(0, index - 1))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const hit = results[active]
      if (hit) select(hit.question.id)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[10vh] sm:pt-[12vh]">
      <button
        type="button"
        aria-label="Close search"
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-[3px] animate-fade"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-title"
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-surface shadow-pop animate-fadeUp"
      >
        <h2 id="search-title" className="sr-only">
          Search questions
        </h2>

        <div className="flex items-center gap-3 border-b border-hairline px-4">
          <Search size={17} className="shrink-0 text-faint" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search questions, topics or technologies…"
            className="h-14 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint"
            autoComplete="off"
            spellCheck={false}
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `search-hit-${results[active].question.id}` : undefined}
          />
          {query ? (
            <button type="button" onClick={() => setQuery('')} className="btn-icon" aria-label="Clear search">
              <X size={15} />
            </button>
          ) : (
            <span className="kbd">Esc</span>
          )}
        </div>

        <div id="search-results" className="max-h-[52vh] overflow-y-auto p-2">
          {!query.trim() && (
            <div className="px-3 py-4">
              <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-faint">Try a topic</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setQuery(suggestion)}
                    className="chip transition-colors hover:border-accent/40 hover:text-ink"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
              <p className="mt-6 text-[12.5px] leading-relaxed text-muted">
                Search across titles, topics, tags and answer text. Press <span className="kbd">⌘</span>{' '}
                <span className="kbd">K</span> anywhere to open this palette.
              </p>
            </div>
          )}

          {query.trim() && results.length === 0 && (
            <div className="px-3 py-10 text-center">
              <p className="text-[14px] font-medium text-ink">No questions match “{query}”</p>
              <p className="mt-1 text-[12.5px] text-muted">Try a shorter term such as “index”, “hooks” or “TLS”.</p>
            </div>
          )}

          {results.map(({ question }, index) => {
            const category = categoryById.get(question.category)
            return (
              <button
                key={question.id}
                id={`search-hit-${question.id}`}
                type="button"
                onMouseEnter={() => setActive(index)}
                onClick={() => select(question.id)}
                className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  index === active ? 'bg-raised' : 'hover:bg-raised/70'
                }`}
              >
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line bg-canvas text-[10px] font-semibold text-faint">
                  {category?.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13.5px] font-medium text-ink">{question.title}</div>
                  <div className="mt-1 flex items-center gap-2 text-[11.5px] text-faint">
                    <span>{category?.name}</span>
                    <span aria-hidden>·</span>
                    <span className="truncate">{topicLabel(question.category, question.topic)}</span>
                    <DifficultyBadge difficulty={question.difficulty} />
                  </div>
                </div>
                <ArrowRight size={14} className={`mt-1.5 shrink-0 ${index === active ? 'text-accent' : 'text-faint/50'}`} />
              </button>
            )
          })}
        </div>

        <div className="flex items-center justify-between border-t border-hairline px-4 py-2.5 text-[11px] text-faint">
          <span className="flex items-center gap-1.5">
            <CornerDownLeft size={12} /> to open
          </span>
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="kbd">↑</span>
              <span className="kbd">↓</span> navigate
            </span>
            <span>{results.length > 0 ? `${results.length} results` : 'Full library search'}</span>
          </span>
        </div>
      </div>
    </div>,
    document.body,
  )
}
