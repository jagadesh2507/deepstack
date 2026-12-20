import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ListFilter,
  Search,
  X,
} from 'lucide-react'
import type { Question } from '../data/types'
import {
  categories,
  categoryById,
  categoryCounts,
  categoryQuestions,
  difficultyOrder,
  difficultyRank,
  getQuestion,
  questions,
  topicById,
  topicCount,
  topicLabel,
  topicQuestions,
  typeOrder,
} from '../data'
import { useAppState } from '../state/AppState'
import { CategoryIcon } from '../components/CategoryIcon'
import { QuestionRow } from '../components/QuestionRow'
import { EmptyState } from '../components/EmptyState'
import { ProgressBar } from '../components/Progress'
import { readingTime } from '../lib/format'

type Mode = 'all' | 'category' | 'topic' | 'bookmarks' | 'completed'

const PAGE_SIZE = 30

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 w-full cursor-pointer appearance-none rounded-lg border border-line bg-canvas pl-2.5 pr-7 text-[11.5px] text-muted outline-none transition-colors hover:border-accent/30 hover:text-ink focus:border-accent/50"
        aria-label={label}
        title={label}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown size={12} className="pointer-events-none absolute right-2 text-faint" />
    </label>
  )
}

export function Browse({ mode }: { mode: Mode }) {
  const { categoryId, topicId } = useParams()
  const [params, setParams] = useSearchParams()
  const { bookmarks, completed, isBookmarked, isCompleted } = useAppState()
  const [visible, setVisible] = useState(PAGE_SIZE)

  const category = categoryId ? categoryById.get(categoryId) : undefined
  const topic = category && topicId ? topicById(category.id, topicId) : undefined

  const q = params.get('q') ?? ''
  const difficulty = params.get('difficulty') ?? 'All'
  const type = params.get('type') ?? 'All'
  const catFilter = params.get('cat') ?? 'All'
  const sort = params.get('sort') ?? 'default'

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'All' || value === 'default') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const resetFilters = () => setParams(new URLSearchParams(), { replace: true })

  const base = useMemo<Question[]>(() => {
    if (mode === 'bookmarks') return bookmarks.map(getQuestion).filter((q): q is Question => Boolean(q))
    if (mode === 'completed') return completed.map(getQuestion).filter((q): q is Question => Boolean(q))
    if (mode === 'topic' && category && topic) return topicQuestions(category.id, topic.id)
    if (mode === 'category' && category) return categoryQuestions(category.id)
    return questions
  }, [mode, bookmarks, completed, category, topic])

  const filtered = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean)

    const result = base.filter((question) => {
      if (difficulty !== 'All' && question.difficulty !== difficulty) return false
      if (type !== 'All' && question.type !== type) return false
      if (mode === 'all' && catFilter !== 'All' && question.category !== catFilter) return false
      if (terms.length > 0) {
        const haystack = [
          question.title,
          question.summary,
          question.shortAnswer,
          ...(question.tags ?? []),
          categoryById.get(question.category)?.name ?? '',
          topicLabel(question.category, question.topic),
        ]
          .join(' ')
          .toLowerCase()
        if (!terms.every((term) => haystack.includes(term))) return false
      }
      return true
    })

    if (sort === 'az') return [...result].sort((a, b) => a.title.localeCompare(b.title))
    if (sort === 'difficulty')
      return [...result].sort(
        (a, b) => difficultyRank[a.difficulty] - difficultyRank[b.difficulty] || a.title.localeCompare(b.title),
      )
    if (sort === 'shortest') return [...result].sort((a, b) => readingTime(a) - readingTime(b))
    return result
  }, [base, q, difficulty, type, catFilter, sort, mode])

  const filterKey = `${mode}|${categoryId}|${topicId}|${q}|${difficulty}|${type}|${catFilter}|${sort}`
  useEffect(() => {
    setVisible(PAGE_SIZE)
  }, [filterKey])

  const hasFilters = Boolean(q || difficulty !== 'All' || type !== 'All' || catFilter !== 'All' || sort !== 'default')
  const completedInCategory = category
    ? completed.filter((id) => getQuestion(id)?.category === category.id).length
    : 0

  if (mode === 'category' && !category) {
    return (
      <EmptyState
        headingLevel="h1"
        title="Category not found"
        description="That technology does not exist in this library. Browse the full technology map instead."
        actionLabel="All technologies"
        actionTo="/technologies"
      />
    )
  }

  if (mode === 'topic' && (!category || !topic)) {
    return (
      <EmptyState
        headingLevel="h1"
        title="Topic not found"
        description="That topic does not exist in this category. Pick another topic from the category page."
        actionLabel="All technologies"
        actionTo="/technologies"
      />
    )
  }

  const header = (() => {
    if (mode === 'all') {
      return (
        <header>
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-accent-strong">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
            Library
          </div>
          <h1 className="mt-3 text-[28px] font-semibold tracking-[-0.03em] text-ink sm:text-[32px]">
            Question library
          </h1>
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted">
            {questions.length} questions with internals, examples, mistakes and interview-ready answers. Filter by
            technology, difficulty and question type.
          </p>
        </header>
      )
    }

    if (mode === 'bookmarks') {
      return (
        <header>
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-accent-strong">
            <Bookmark size={12} />
            Saved
          </div>
          <h1 className="mt-3 text-[28px] font-semibold tracking-[-0.03em] text-ink sm:text-[32px]">Bookmarks</h1>
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted">
            {bookmarks.length > 0
              ? `${bookmarks.length} questions saved for a second pass. Stored in this browser.`
              : 'Questions you bookmark will appear here. Use the bookmark icon on any list or question page.'}
          </p>
        </header>
      )
    }

    if (mode === 'completed') {
      const pct = questions.length ? Math.round((completed.length / questions.length) * 100) : 0
      return (
        <header>
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={12} />
            Progress
          </div>
          <h1 className="mt-3 text-[28px] font-semibold tracking-[-0.03em] text-ink sm:text-[32px]">
            Completed questions
          </h1>
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted">
            {completed.length > 0
              ? `${completed.length} of ${questions.length} questions completed. Review them here whenever you need a refresher.`
              : 'Nothing marked complete yet. Open a question and mark it complete when you can explain it without notes.'}
          </p>
          {completed.length > 0 && (
            <div className="mt-4 flex max-w-sm items-center gap-3">
              <ProgressBar value={completed.length} total={questions.length} className="flex-1" tone="ok" />
              <span className="font-mono text-[10.5px] text-faint">{pct}%</span>
            </div>
          )}
        </header>
      )
    }

    if (mode === 'topic' && category && topic) {
      const count = topicCount(category.id, topic.id)
      return (
        <header>
          <Link
            to={`/category/${category.id}`}
            className="inline-flex items-center gap-1.5 text-[11.5px] text-faint transition-colors hover:text-ink"
          >
            <ArrowLeft size={12} />
            {category.name}
          </Link>
          <div className="mt-3 flex items-start gap-3">
            <div className="mt-0.5 grid h-9 w-9 place-items-center rounded-lg border border-line bg-surface text-muted">
              <CategoryIcon name={category.icon} size={16} />
            </div>
            <div>
              <h1 className="text-[26px] font-semibold tracking-[-0.03em] text-ink sm:text-[30px]">{topic.name}</h1>
              <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted">{topic.description}</p>
            </div>
          </div>
          <p className="mt-3 text-[11.5px] text-faint">
            {count} {count === 1 ? 'question' : 'questions'} · {category.name}
          </p>
          <TopicChips category={category} activeTopic={topic.id} />
        </header>
      )
    }

    if (mode === 'category' && category) {
      const count = categoryCounts.get(category.id) ?? 0
      return (
        <header>
          <Link
            to="/technologies"
            className="inline-flex items-center gap-1.5 text-[11.5px] text-faint transition-colors hover:text-ink"
          >
            <ArrowLeft size={12} />
            All technologies
          </Link>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface text-accent">
                <CategoryIcon name={category.icon} size={18} />
              </div>
              <div>
                <h1 className="text-[27px] font-semibold tracking-[-0.03em] text-ink sm:text-[31px]">
                  {category.name}
                </h1>
                <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted">{category.blurb}</p>
              </div>
            </div>
            <div className="shrink-0 rounded-lg border border-line bg-surface px-3 py-2 text-right">
              <div className="text-[16px] font-semibold leading-none text-ink">{count}</div>
              <div className="mt-1 text-[10px] text-faint">questions</div>
            </div>
          </div>
          <div className="mt-4 flex max-w-sm items-center gap-3">
            <ProgressBar value={completedInCategory} total={count} className="flex-1" />
            <span className="whitespace-nowrap font-mono text-[10px] text-faint">
              {completedInCategory}/{count}
            </span>
          </div>
          <TopicChips category={category} />
        </header>
      )
    }

    return null
  })()

  return (
    <div className="space-y-6">
      {header}

      <section aria-label="Filters" className="rounded-xl border border-line bg-surface p-3">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-faint" />
            <input
              value={q}
              onChange={(event) => setFilter('q', event.target.value)}
              placeholder="Filter this list…"
              className="h-8 w-full rounded-lg border border-line bg-canvas pl-8 pr-8 text-[12px] text-ink outline-none transition-colors placeholder:text-faint focus:border-accent/50"
              aria-label="Filter questions"
            />
            {q && (
              <button
                type="button"
                onClick={() => setFilter('q', '')}
                className="absolute right-1.5 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded text-faint hover:bg-raised hover:text-ink"
                aria-label="Clear filter text"
              >
                <X size={12} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {mode === 'all' && (
              <FilterSelect
                label="Category"
                value={catFilter}
                onChange={(value) => setFilter('cat', value)}
                options={[
                  { value: 'All', label: 'All categories' },
                  ...categories
                    .filter((c) => (categoryCounts.get(c.id) ?? 0) > 0)
                    .map((c) => ({ value: c.id, label: c.name })),
                ]}
              />
            )}
            <FilterSelect
              label="Type"
              value={type}
              onChange={(value) => setFilter('type', value)}
              options={[{ value: 'All', label: 'All types' }, ...typeOrder.map((t) => ({ value: t, label: t }))]}
            />
            <FilterSelect
              label="Sort"
              value={sort}
              onChange={(value) => setFilter('sort', value)}
              options={[
                { value: 'default', label: 'Library order' },
                { value: 'difficulty', label: 'Easiest first' },
                { value: 'az', label: 'Title A–Z' },
                { value: 'shortest', label: 'Shortest read' },
              ]}
            />
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-hairline pt-2.5">
          <span className="mr-1 flex items-center gap-1 text-[10px] uppercase tracking-[0.1em] text-faint">
            <ListFilter size={11} /> Difficulty
          </span>
          {(['All', ...difficultyOrder] as const).map((level) => {
            const active = difficulty === level
            return (
              <button
                key={level}
                type="button"
                onClick={() => setFilter('difficulty', level)}
                aria-pressed={active}
                className={`rounded-md border px-2 py-[3px] text-[10.5px] font-medium transition-colors ${
                  active
                    ? 'border-accent/40 bg-accent-soft text-accent-strong'
                    : 'border-transparent text-faint hover:bg-raised hover:text-ink'
                }`}
              >
                {level}
              </button>
            )
          })}
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto flex items-center gap-1 rounded-md px-2 py-[3px] text-[10.5px] text-muted transition-colors hover:bg-raised hover:text-ink"
            >
              <X size={11} /> Reset
            </button>
          )}
        </div>
      </section>

      <div className="flex items-center justify-between gap-3 px-0.5">
        <p className="text-[11.5px] text-faint">
          {filtered.length} {filtered.length === 1 ? 'question' : 'questions'}
          {hasFilters ? ' match these filters' : ''}
        </p>
        {filtered.length > 0 && (
          <p className="text-[11px] text-faint">
            Showing {Math.min(visible, filtered.length)} of {filtered.length}
          </p>
        )}
      </div>

      {filtered.length > 0 ? (
        <>
          <div className="divide-y divide-hairline overflow-hidden rounded-xl border border-line bg-surface">
            {filtered.slice(0, visible).map((question) => (
              <QuestionRow
                key={question.id}
                question={question}
                showCategory={mode === 'all' || mode === 'bookmarks' || mode === 'completed'}
              />
            ))}
          </div>

          {visible < filtered.length && (
            <div className="flex justify-center pt-1">
              <button type="button" onClick={() => setVisible((v) => v + PAGE_SIZE)} className="btn px-4">
                Show {Math.min(PAGE_SIZE, filtered.length - visible)} more
              </button>
            </div>
          )}

          {mode === 'all' && !hasFilters && (
            <p className="pt-1 text-center text-[11px] text-faint">
              Looking for something specific? Press <span className="kbd">⌘</span> <span className="kbd">K</span> to
              search across every answer.
            </p>
          )}
        </>
      ) : (
        <EmptyState
          icon={mode === 'bookmarks' ? <Bookmark size={18} /> : mode === 'completed' ? <CheckCircle2 size={18} /> : <Search size={18} />}
          title={
            mode === 'bookmarks'
              ? 'No bookmarks yet'
              : mode === 'completed'
                ? 'Nothing completed yet'
                : base.length === 0 && !hasFilters && mode === 'topic'
                  ? 'No questions in this topic yet'
                  : base.length === 0 && !hasFilters && mode === 'category'
                    ? 'No questions in this category yet'
                    : 'No questions match those filters'
          }
          description={
            mode === 'bookmarks'
              ? 'Save a question with the bookmark icon and it will show up here.'
              : mode === 'completed'
                ? 'Open a question and use the complete button when you are ready.'
                : base.length === 0 && !hasFilters && mode === 'topic'
                  ? 'This topic is an expansion point. Explore the other topics in this category in the meantime.'
                  : base.length === 0 && !hasFilters && mode === 'category'
                    ? 'This track is an expansion point and its questions are still being authored. Try an active technology instead.'
                    : 'Try removing a filter, widening the difficulty, or searching a different term.'
          }
          actionLabel={
            hasFilters
              ? 'Clear filters'
              : base.length === 0 && !hasFilters && mode === 'topic'
                ? 'Back to category'
                : base.length === 0 && !hasFilters && mode === 'category'
                  ? 'All technologies'
                  : 'Browse all questions'
          }
          actionTo={
            hasFilters
              ? undefined
              : base.length === 0 && !hasFilters && mode === 'topic'
                ? `/category/${category?.id ?? ''}`
                : base.length === 0 && !hasFilters && mode === 'category'
                  ? '/technologies'
                  : '/browse'
          }
        >
          {hasFilters && (
            <button type="button" onClick={resetFilters} className="btn btn-primary mt-5">
              Clear filters
            </button>
          )}
        </EmptyState>
      )}
    </div>
  )
}

function TopicChips({ category, activeTopic }: { category: NonNullable<ReturnType<typeof categoryById.get>>; activeTopic?: string }) {
  return (
    <div className="mt-4 flex flex-wrap gap-1.5">
      {category.topics.map((item) => {
        const count = topicCount(category.id, item.id)
        const active = activeTopic === item.id
        return (
          <Link
            key={item.id}
            to={`/category/${category.id}/topic/${item.id}`}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[10.5px] transition-colors ${
              active
                ? 'border-accent/40 bg-accent-soft text-accent-strong'
                : 'border-line bg-surface text-faint hover:border-accent/25 hover:text-ink'
            }`}
          >
            {item.name}
            <span className="font-mono text-[9px] opacity-60">{count}</span>
          </Link>
        )
      })}
    </div>
  )
}
