import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import {
  categoriesInGroup,
  categoryCounts,
  getQuestion,
  groups,
  questionById,
  totalQuestions,
  topicCount,
} from '../data'
import { CategoryIcon } from '../components/CategoryIcon'
import { ProgressBar } from '../components/Progress'
import { useAppState } from '../state/AppState'

export function Technologies() {
  const { completed } = useAppState()
  const activeCount = groups.reduce(
    (sum, group) => sum + categoriesInGroup(group.id).filter((c) => (categoryCounts.get(c.id) ?? 0) > 0).length,
    0,
  )

  return (
    <div className="space-y-9">
      <header className="max-w-2xl">
        <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-accent-strong">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
          Technology map
        </div>
        <h1 className="mt-3 text-[28px] font-semibold tracking-[-0.03em] text-ink sm:text-[34px]">
          All technologies
        </h1>
        <p className="mt-2.5 text-[14px] leading-relaxed text-muted">
          {totalQuestions} curated questions across {activeCount} active tracks. Every category is structured by topic,
          so you can study a concept end to end instead of jumping between unrelated answers.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link to="/browse" className="btn btn-primary h-9">
            Browse all questions
            <ArrowRight size={14} />
          </Link>
          <Link to="/bookmarks" className="btn h-9">
            Your bookmarks
          </Link>
        </div>
      </header>

      <div className="space-y-8">
        {groups.map((group) => {
          const cats = categoriesInGroup(group.id)
          const groupTotal = cats.reduce((sum, cat) => sum + (categoryCounts.get(cat.id) ?? 0), 0)
          if (cats.length === 0) return null

          return (
            <section key={group.id}>
              <div className="mb-3 flex items-baseline justify-between gap-3 border-b border-hairline pb-2.5">
                <h2 className="text-[13px] font-semibold uppercase tracking-[0.1em] text-muted">{group.name}</h2>
                <span className="font-mono text-[10.5px] text-faint">{groupTotal} questions</span>
              </div>

              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {cats.map((category) => {
                  const count = categoryCounts.get(category.id) ?? 0
                  const done = completed.filter((id) => getQuestion(id)?.category === category.id).length
                  const pct = count > 0 ? Math.round((done / count) * 100) : 0
                  return (
                    <div
                      key={category.id}
                      className={`group relative rounded-xl border bg-surface p-4 transition-colors ${
                        count > 0 ? 'border-line hover:border-accent/30' : 'border-dashed border-line'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-raised text-muted group-hover:text-accent">
                          <CategoryIcon name={category.icon} size={15} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="truncate text-[13.5px] font-semibold text-ink">
                              <Link to={`/category/${category.id}`} className="hover:text-accent-strong">
                                {category.name}
                              </Link>
                            </h3>
                            {count === 0 && (
                              <span className="shrink-0 rounded border border-line px-1 py-px text-[8.5px] uppercase tracking-wide text-faint">
                                soon
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[10.5px] text-faint">
                            {count > 0 ? `${count} questions · ${category.topics.length} topics` : 'Expansion point'}
                          </p>
                        </div>
                        <Link
                          to={`/category/${category.id}`}
                          className="text-faint/50 transition-colors hover:text-accent"
                          aria-label={`Open ${category.name}`}
                        >
                          <ArrowUpRight size={14} />
                        </Link>
                      </div>

                      <p className="mt-2.5 line-clamp-2 text-[12px] leading-relaxed text-muted">{category.blurb}</p>

                      {count > 0 ? (
                        <>
                          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
                            {category.topics
                              .filter((topic) => topicCount(category.id, topic.id) > 0)
                              .slice(0, 4)
                              .map((topic) => (
                                <Link
                                  key={topic.id}
                                  to={`/category/${category.id}/topic/${topic.id}`}
                                  className="text-[10.5px] text-faint transition-colors hover:text-accent"
                                >
                                  {topic.name}
                                </Link>
                              ))}
                          </div>
                          <div className="mt-3.5 flex items-center gap-2">
                            <ProgressBar value={done} total={count} className="flex-1" />
                            <span className="font-mono text-[9.5px] text-faint">{pct}%</span>
                          </div>
                        </>
                      ) : (
                        <div className="mt-3 text-[10.5px] text-faint">
                          Questions are being authored for this track.
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      <div className="rounded-xl border border-line bg-surface p-5">
        <h2 className="text-[13.5px] font-semibold text-ink">A note on coverage</h2>
        <p className="mt-1.5 max-w-3xl text-[12.5px] leading-relaxed text-muted">
          This release focuses on depth in C#/.NET, SQL and PostgreSQL, MySQL, JavaScript, React, system design and
          networking/security. Tracks marked <span className="text-faint">soon</span> are explicit expansion points with
          live category pages, so the structure is ready when the questions land. Library size:{' '}
          {questionById.size} questions.
        </p>
      </div>
    </div>
  )
}
