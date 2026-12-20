import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Library,
  Shuffle,
} from 'lucide-react'
import {
  categories,
  categoryCounts,
  categoryById,
  getQuestion,
  questions,
  recommendedTopics,
  totalQuestions,
  topicCount,
  topicLabel,
} from '../data'
import { useAppState } from '../state/AppState'
import { CategoryIcon } from '../components/CategoryIcon'
import { DifficultyBadge } from '../components/Badges'
import { ProgressBar, ProgressRing } from '../components/Progress'
import { SectionHeading } from '../components/EmptyState'
import { QuestionRow } from '../components/QuestionRow'
import { readingTime, relativeTime } from '../lib/format'

const startPoints = ['async-await-internals', 'composite-index-leftmost-prefix', 'closures']

export function Dashboard() {
  const navigate = useNavigate()
  const { completed, bookmarks, recents, isCompleted } = useAppState()

  const activeCategories = categories.filter((c) => (categoryCounts.get(c.id) ?? 0) > 0)
  const plannedCategories = categories.filter((c) => (categoryCounts.get(c.id) ?? 0) === 0)
  const completionPct = Math.round((completed.length / totalQuestions) * 100)
  const hasActivity = recents.length > 0 || completed.length > 0

  const recentQuestions = recents
    .map((recent) => ({ recent, question: getQuestion(recent.id) }))
    .filter((item): item is { recent: { id: string; at: number }; question: NonNullable<ReturnType<typeof getQuestion>> } =>
      Boolean(item.question),
    )
    .slice(0, 3)

  const openRandom = () => {
    const pick = questions[Math.floor(Math.random() * questions.length)]
    navigate(`/question/${pick.id}`)
  }

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="absolute inset-0 grid-bg opacity-50" aria-hidden />
        <div className="absolute inset-x-0 top-0 h-[280px] glow" aria-hidden />
        <div className="relative px-6 py-9 sm:px-9 sm:py-11 lg:px-11">
          <div className="flex items-center gap-2 text-[11.5px] font-medium uppercase tracking-[0.16em] text-accent-strong">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
            {hasActivity ? 'Welcome back' : 'Welcome to deepstack'}
          </div>

          <h1 className="mt-4 max-w-[680px] text-balance text-[30px] font-semibold leading-[1.08] tracking-[-0.035em] text-ink sm:text-[40px] lg:text-[46px]">
            Understand the stack.
            <br className="hidden sm:block" />{' '}
            <span className="text-muted">Not just the answer.</span>
          </h1>

          <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted sm:text-[15px]">
            A depth-first interview library for developers. Read the internals, trace the trade-offs, then practise the
            exact answer you would give in a real interview.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <Link to="/browse" className="btn btn-primary h-9 px-4">
              Browse {totalQuestions} questions
              <ArrowRight size={14} />
            </Link>
            <button type="button" onClick={openRandom} className="btn h-9 px-3.5">
              <Shuffle size={14} />
              Random question
            </button>
            <Link to="/technologies" className="btn btn-ghost h-9 px-2.5 text-muted">
              View technologies
            </Link>
          </div>

          <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-faint">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={12} /> Local progress tracking
            </span>
            <span className="flex items-center gap-1.5">
              <Bookmark size={12} /> No account required
            </span>
            <span className="flex items-center gap-1.5">
              <Clock size={12} /> English and Tanglish
            </span>
          </p>
        </div>
      </section>

      <section aria-label="Library stats" className="grid gap-3 sm:grid-cols-3">
        <div className="card flex items-center gap-3.5 p-4">
          <div className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-raised text-muted">
            <Library size={16} />
          </div>
          <div>
            <div className="text-[20px] font-semibold leading-none tracking-tight text-ink">{totalQuestions}</div>
            <div className="mt-1.5 text-[11.5px] text-muted">Questions across {activeCategories.length} technologies</div>
          </div>
        </div>
        <div className="card flex items-center gap-3.5 p-4">
          <div className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-raised text-emerald-500">
            <CheckCircle2 size={16} />
          </div>
          <div>
            <div className="text-[20px] font-semibold leading-none tracking-tight text-ink">
              {completed.length}
              <span className="ml-1 text-[12px] font-normal text-faint">/ {totalQuestions}</span>
            </div>
            <div className="mt-1.5 text-[11.5px] text-muted">Completed · {completionPct}% of the library</div>
          </div>
        </div>
        <div className="card flex items-center gap-3.5 p-4">
          <div className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-raised text-accent">
            <Bookmark size={16} />
          </div>
          <div>
            <div className="text-[20px] font-semibold leading-none tracking-tight text-ink">{bookmarks.length}</div>
            <div className="mt-1.5 text-[11.5px] text-muted">Bookmarked for a second pass</div>
          </div>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-hairline px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative grid place-items-center">
              <ProgressRing value={completed.length} total={totalQuestions} size={46} />
              <span className="absolute text-[9.5px] font-semibold text-ink">{completionPct}%</span>
            </div>
            <div>
              <h2 className="text-[15px] font-semibold text-ink">Continue learning</h2>
              <p className="mt-0.5 text-[12px] text-muted">
                {completed.length > 0
                  ? `${completed.length} complete · keep the streak going`
                  : 'Your progress is saved in this browser.'}
              </p>
            </div>
          </div>
          <Link to="/completed" className="text-[12px] font-medium text-accent hover:underline">
            Review completed
          </Link>
        </div>

        {recentQuestions.length > 0 ? (
          <div className="divide-y divide-hairline">
            {recentQuestions.map(({ question, recent }) => (
              <Link
                key={question.id}
                to={`/question/${question.id}`}
                className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-raised/50"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] text-faint">
                    {categoryById.get(question.category)?.name} · {topicLabel(question.category, question.topic)}
                  </div>
                  <div className="mt-0.5 truncate text-[13.5px] font-medium text-ink group-hover:text-accent-strong">
                    {question.title}
                  </div>
                </div>
                <div className="hidden items-center gap-3 sm:flex">
                  <DifficultyBadge difficulty={question.difficulty} />
                  <span className="text-[11px] text-faint">{relativeTime(recent.at)}</span>
                </div>
                <ArrowUpRight size={14} className="shrink-0 text-faint group-hover:text-accent" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="px-5 py-4">
            <p className="mb-3 text-[12px] text-muted">
              No questions opened yet. Start with one of these foundation questions:
            </p>
            <div className="divide-y divide-hairline rounded-lg border border-hairline">
              {startPoints.map((id) => {
                const question = getQuestion(id)
                if (!question) return null
                return (
                  <Link
                    key={id}
                    to={`/question/${id}`}
                    className="group flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-raised/50"
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-line bg-raised text-[10px] font-semibold text-faint">
                      {question.category === 'csharp' ? 'C#' : question.category === 'sql' ? 'SQL' : 'JS'}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[13px] text-ink group-hover:text-accent-strong">
                      {question.title}
                    </span>
                    <DifficultyBadge difficulty={question.difficulty} />
                    <span className="hidden text-[11px] text-faint sm:inline">{readingTime(question)} min</span>
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </section>

      <section>
        <SectionHeading
          title="Technology categories"
          description="Structured tracks, from language semantics to distributed systems."
          action={
            <Link
              to="/technologies"
              className="flex items-center gap-1 text-[12px] font-medium text-muted hover:text-ink"
            >
              All technologies <ArrowRight size={13} />
            </Link>
          }
        />

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {activeCategories.map((category) => {
            const count = categoryCounts.get(category.id) ?? 0
            const done = completed.filter((id) => getQuestion(id)?.category === category.id).length
            const pct = count ? Math.round((done / count) * 100) : 0
            const topicPreview = category.topics.filter((t) => topicCount(category.id, t.id) > 0).slice(0, 3)
            return (
              <Link
                key={category.id}
                to={`/category/${category.id}`}
                className="card group relative flex flex-col p-4 transition-all duration-200 hover:border-accent/30 hover:shadow-card"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-raised text-muted transition-colors group-hover:border-accent/25 group-hover:text-accent">
                      <CategoryIcon name={category.icon} size={15} />
                    </div>
                    <div>
                      <h3 className="text-[13.5px] font-semibold text-ink">{category.name}</h3>
                      <p className="text-[10.5px] text-faint">{count} questions</p>
                    </div>
                  </div>
                  <ArrowUpRight size={14} className="mt-0.5 text-faint/50 transition-colors group-hover:text-accent" />
                </div>

                <p className="mt-3 line-clamp-2 text-[12px] leading-relaxed text-muted">{category.blurb}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {topicPreview.map((topic) => (
                    <span
                      key={topic.id}
                      className="rounded border border-hairline bg-raised/60 px-1.5 py-0.5 text-[10px] text-faint"
                    >
                      {topic.name}
                    </span>
                  ))}
                </div>

                <div className="mt-auto pt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[10px] text-faint">
                    <span>{done > 0 ? `${done} completed` : 'Not started'}</span>
                    <span className="font-mono">{pct}%</span>
                  </div>
                  <ProgressBar value={done} total={count} />
                </div>
              </Link>
            )
          })}
        </div>

        {plannedCategories.length > 0 && (
          <div className="mt-4 flex flex-col gap-2 rounded-xl border border-dashed border-line px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="text-[12px] font-medium text-ink">Expansion points</span>
              <p className="mt-0.5 text-[11.5px] text-muted">
                Planned tracks. Category pages are live with curated starting links.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {plannedCategories.map((category) => (
                <Link
                  key={category.id}
                  to={`/category/${category.id}`}
                  className="chip transition-colors hover:border-accent/30 hover:text-ink"
                >
                  {category.name}
                  <span className="text-[9px] uppercase tracking-wide text-faint/70">soon</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <SectionHeading title="Recommended next" description="High-leverage topics worth a careful pass." />
          <div className="divide-y divide-hairline overflow-hidden rounded-xl border border-line bg-surface">
            {recommendedTopics.slice(0, 5).map((item) => {
              const category = categoryById.get(item.category)
              const count = topicCount(item.category, item.topic)
              return (
                <Link
                  key={`${item.category}-${item.topic}`}
                  to={`/category/${item.category}/topic/${item.topic}`}
                  className="group flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-raised/50"
                >
                  <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md border border-line bg-raised text-faint">
                    <CategoryIcon name={category?.icon ?? 'boxes'} size={13} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-[13px] font-medium text-ink group-hover:text-accent-strong">
                        {topicLabel(item.category, item.topic)}
                      </span>
                      <span className="shrink-0 text-[10px] text-faint">{count} Q</span>
                    </div>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">{item.reason}</p>
                  </div>
                  <ArrowRight size={13} className="mt-1 shrink-0 text-faint/50 group-hover:text-accent" />
                </Link>
              )
            })}
          </div>
        </div>

        <div>
          <SectionHeading title="Recently viewed" description="Pick up where you left off." />
          {recentQuestions.length > 0 ? (
            <div className="divide-y divide-hairline overflow-hidden rounded-xl border border-line bg-surface">
              {recentQuestions.map(({ question, recent }) => (
                <Link
                  key={question.id}
                  to={`/question/${question.id}`}
                  className="group block px-4 py-3 transition-colors hover:bg-raised/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] text-faint">{relativeTime(recent.at)}</span>
                    <span className="flex items-center gap-1 text-[10px] text-faint">
                      {isCompleted(question.id) && <CheckCircle2 size={11} className="text-emerald-500" />}
                      {readingTime(question)} min
                    </span>
                  </div>
                  <div className="mt-1 line-clamp-2 text-[12.5px] font-medium leading-snug text-ink group-hover:text-accent-strong">
                    {question.title}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-line px-4 py-8 text-center">
              <p className="text-[12.5px] text-muted">Questions you open will appear here.</p>
              <button
                type="button"
                onClick={openRandom}
                className="mt-3 text-[12px] font-medium text-accent hover:underline"
              >
                Surprise me with a question
              </button>
            </div>
          )}

          <div className="mt-4 rounded-xl border border-line bg-surface p-4">
            <h3 className="text-[12.5px] font-semibold text-ink">How to use this library</h3>
            <ol className="mt-2.5 space-y-2 text-[11.5px] leading-relaxed text-muted">
              <li className="flex gap-2">
                <span className="font-mono text-[10px] text-faint">01</span>
                Read the internals, not only the short answer.
              </li>
              <li className="flex gap-2">
                <span className="font-mono text-[10px] text-faint">02</span>
                Say the interview answer out loud before revealing it.
              </li>
              <li className="flex gap-2">
                <span className="font-mono text-[10px] text-faint">03</span>
                Mark complete only when you can explain it to someone else.
              </li>
            </ol>
          </div>
        </div>
      </section>
    </div>
  )
}
