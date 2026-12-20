import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Info,
  Lightbulb,
  Link2,
  TriangleAlert,
} from 'lucide-react'
import type { Question } from '../data/types'
import {
  categoryById,
  getQuestion,
  neighbours,
  relatedQuestions,
  topicLabel,
  topicPath,
} from '../data'
import { useAppState } from '../state/AppState'
import { DifficultyBadge, TypeBadge } from '../components/Badges'
import { CodeBlock } from '../components/CodeBlock'
import { RichText } from '../components/RichText'
import { EmptyState } from '../components/EmptyState'
import { readingTime } from '../lib/format'

interface TocSection {
  id: string
  label: string
}

function useActiveSection(ids: string[], key: string) {
  const [active, setActive] = useState(ids[0] ?? '')

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-76px 0px -62% 0px', threshold: 0 },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return active
}

function Section({
  id,
  title,
  kicker,
  children,
}: {
  id: string
  title: string
  kicker?: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-hairline pt-7">
      {kicker && <div className="mb-1 text-[10px] font-medium uppercase tracking-[0.14em] text-faint">{kicker}</div>}
      <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-ink">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function QuestionMeta({ question }: { question: Question }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <DifficultyBadge difficulty={question.difficulty} dot />
      <TypeBadge type={question.type} />
      <span className="flex items-center gap-1 text-[11.5px] text-faint">
        <Clock size={11.5} /> {readingTime(question)} min read
      </span>
    </div>
  )
}

export function QuestionPage() {
  const { questionId } = useParams()
  const question = getQuestion(questionId ?? '')
  const {
    addRecent,
    isBookmarked,
    toggleBookmark,
    isCompleted,
    toggleCompleted,
    lang,
    setLang,
  } = useAppState()

  const [answerOpen, setAnswerOpen] = useState(true)
  const [copied, setCopied] = useState(false)

  const related = useMemo(() => (question ? relatedQuestions(question, 3) : []), [question])
  const nav = useMemo(() => (question ? neighbours(question) : {}), [question])

  const sectionList = useMemo<TocSection[]>(() => {
    if (!question) return []
    const sections: TocSection[] = [
      { id: 'overview', label: 'Overview' },
      { id: 'why', label: 'Why it exists' },
      { id: 'internals', label: 'How it works' },
    ]
    if (question.example) sections.push({ id: 'example', label: 'Practical example' })
    if (question.code) sections.push({ id: 'code', label: 'Code example' })
    if (question.useCases?.length) sections.push({ id: 'use-cases', label: 'Real-world use' })
    if (question.mistakes?.length) sections.push({ id: 'mistakes', label: 'Common mistakes' })
    sections.push({ id: 'short-answer', label: 'Interview answer' })
    if (question.followUps?.length) sections.push({ id: 'follow-ups', label: 'Follow-up questions' })
    sections.push({ id: 'related', label: 'Related questions' })
    return sections
  }, [question])

  const active = useActiveSection(
    sectionList.map((section) => section.id),
    question?.id ?? '',
  )

  useEffect(() => {
    if (!question) return
    addRecent(question.id)
    document.title = `${question.title} — Deepstack`
    return () => {
      document.title = 'Deepstack — Developer interview preparation'
    }
  }, [question, addRecent])

  if (!question) {
    return (
      <EmptyState
        headingLevel="h1"
        title="Question not found"
        description="This question may have moved. Search the library or browse by technology instead."
        actionLabel="Browse all questions"
        actionTo="/browse"
      />
    )
  }

  const category = categoryById.get(question.category)
  const ta = question.ta
  const showTanglish = lang === 'ta' && Boolean(ta)
  const title = showTanglish && ta?.title ? ta.title : question.title
  const summary = showTanglish && ta?.summary ? ta.summary : question.summary
  const shortAnswer = showTanglish && ta?.shortAnswer ? ta.shortAnswer : question.shortAnswer
  const bookmarked = isBookmarked(question.id)
  const completed = isCompleted(question.id)
  const codeSample = typeof question.code === 'string'
    ? { language: 'text', code: question.code }
    : question.code

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_224px] xl:gap-12">
      <article className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-faint">
          <Link to="/browse" className="transition-colors hover:text-ink">
            Library
          </Link>
          <ChevronRight size={11} className="text-faint/50" />
          {category && (
            <>
              <Link to={`/category/${category.id}`} className="transition-colors hover:text-ink">
                {category.name}
              </Link>
              <ChevronRight size={11} className="text-faint/50" />
            </>
          )}
          <Link
            to={topicPath(question.category, question.topic)}
            className="transition-colors hover:text-ink"
          >
            {topicLabel(question.category, question.topic)}
          </Link>
        </div>

        <header className="max-w-[780px]">
          <h1 className="text-balance text-[27px] font-semibold leading-[1.18] tracking-[-0.03em] text-ink sm:text-[34px]">
            {title}
          </h1>
          <p className="mt-3 max-w-[680px] text-[14.5px] leading-relaxed text-muted">{summary}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
            <QuestionMeta question={question} />
            {ta && lang === 'en' && (
              <button
                type="button"
                onClick={() => setLang('ta')}
                className="inline-flex items-center gap-1 rounded-md border border-accent/25 bg-accent-soft px-1.5 py-0.5 text-[10.5px] font-medium text-accent-strong transition-colors hover:border-accent/50"
                title="Show the Tanglish translation"
              >
                த Tanglish available
              </button>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-y border-hairline py-3">
            <button
              type="button"
              onClick={() => toggleBookmark(question.id)}
              aria-pressed={bookmarked}
              className={`btn h-8 px-2.5 ${bookmarked ? 'border-accent/40 bg-accent-soft text-accent-strong' : ''}`}
            >
              <Bookmark size={13.5} fill={bookmarked ? 'currentColor' : 'none'} />
              {bookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>
            <button
              type="button"
              onClick={() => toggleCompleted(question.id)}
              aria-pressed={completed}
              className={`btn h-8 px-2.5 ${
                completed ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : ''
              }`}
            >
              {completed ? <CheckCircle2 size={13.5} /> : <Circle size={13.5} />}
              {completed ? 'Completed' : 'Mark complete'}
            </button>
            <button type="button" onClick={copyLink} className="btn btn-ghost h-8 px-2.5" aria-label="Copy link to question">
              {copied ? <Check size={13.5} className="text-emerald-500" /> : <Link2 size={13.5} />}
              {copied ? 'Link copied' : 'Copy link'}
            </button>
            <span className="ml-auto hidden text-[10.5px] text-faint sm:inline">
              {category?.name} · {topicLabel(question.category, question.topic)}
            </span>
          </div>

          {lang === 'ta' && (
            <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-[11.5px] text-muted">
              <Info size={13} className="shrink-0 text-accent" />
              {ta ? (
                <>
                  Showing the Tanglish translation for this question.
                  <button type="button" onClick={() => setLang('en')} className="font-medium text-accent hover:underline">
                    View in English
                  </button>
                </>
              ) : (
                <>
                  Tanglish translation is not available for this question yet. Showing English.
                  <button type="button" onClick={() => setLang('en')} className="font-medium text-accent hover:underline">
                    Switch to English
                  </button>
                </>
              )}
            </div>
          )}
        </header>

        <div className="mt-8 max-w-[780px] space-y-8">
          <Section id="overview" title="Overview" kicker="Explanation">
            <RichText text={question.explanation} />
          </Section>

          <Section id="why" title="Why this concept exists" kicker="Motivation">
            <RichText text={question.why} />
          </Section>

          <Section id="internals" title="How it works internally" kicker="Mechanics">
            <RichText text={question.internals} />
          </Section>

          {question.example && (
            <Section id="example" title="Practical example" kicker="Applied">
              <RichText text={question.example} />
            </Section>
          )}

          {codeSample && (
            <Section id="code" title="Code example" kicker={codeSample.language.toUpperCase()}>
              <CodeBlock
                code={codeSample.code}
                language={codeSample.language}
                label={codeSample.label}
                output={question.output}
              />
              {!question.output && question.example && (
                <p className="mt-2 text-[11px] text-faint">Trace the flow before reading the explanation again.</p>
              )}
            </Section>
          )}

          {question.useCases && question.useCases.length > 0 && (
            <Section id="use-cases" title="Real-world use cases" kicker="Where it matters">
              <ul className="space-y-2">
                {question.useCases.map((item) => (
                  <li key={item} className="flex gap-2.5 text-[13.5px] leading-relaxed text-muted">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {question.mistakes && question.mistakes.length > 0 && (
            <Section id="mistakes" title="Common mistakes" kicker="What interviewers listen for">
              <ul className="space-y-2.5 rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-4">
                {question.mistakes.map((item) => (
                  <li key={item} className="flex gap-2.5 text-[13px] leading-relaxed text-muted">
                    <TriangleAlert size={14} className="mt-0.5 shrink-0 text-amber-500/80" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <section id="short-answer" className="scroll-mt-24 border-t border-hairline pt-7">
            <div className="mb-1 text-[10px] font-medium uppercase tracking-[0.14em] text-faint">
              Say it out loud
            </div>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-ink">Interview-ready answer</h2>
              <button
                type="button"
                onClick={() => setAnswerOpen((open) => !open)}
                className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-muted transition-colors hover:bg-raised hover:text-ink"
                aria-expanded={answerOpen}
              >
                {answerOpen ? <EyeOff size={12.5} /> : <Eye size={12.5} />}
                {answerOpen ? 'Hide answer' : 'Reveal answer'}
              </button>
            </div>
            <p className="mt-2 text-[12px] text-faint">
              Try answering in 30–60 seconds first. Then compare structure, not just wording.
            </p>

            {answerOpen ? (
              <div className="mt-3 rounded-xl border border-accent/25 bg-accent-soft/60 p-4 sm:p-5">
                <RichText text={shortAnswer} />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAnswerOpen(true)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line px-4 py-7 text-[12.5px] text-muted transition-colors hover:border-accent/40 hover:text-ink"
              >
                <Eye size={14} /> Reveal the interview-ready answer
              </button>
            )}
          </section>

          {question.followUps && question.followUps.length > 0 && (
            <Section id="follow-ups" title="Likely follow-up questions" kicker="Go deeper">
              <div className="divide-y divide-hairline rounded-xl border border-line bg-surface">
                {question.followUps.map((item, index) => (
                  <div key={item} className="flex gap-3 px-4 py-3">
                    <span className="mt-px font-mono text-[10px] text-faint">{String(index + 1).padStart(2, '0')}</span>
                    <p className="text-[13px] leading-relaxed text-muted">{item}</p>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-faint">
                Strong candidates answer follow-ups with a trade-off, not a definition.
              </p>
            </Section>
          )}

          {related.length > 0 && (
            <Section id="related" title="Related questions" kicker="Continue the thread">
              <div className="grid gap-2.5 sm:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    to={`/question/${item.id}`}
                    className="group flex flex-col rounded-lg border border-line bg-surface p-3.5 transition-colors hover:border-accent/30"
                  >
                    <span className="text-[10px] text-faint">{topicLabel(item.category, item.topic)}</span>
                    <span className="mt-1.5 line-clamp-3 text-[12.5px] font-medium leading-snug text-ink group-hover:text-accent-strong">
                      {item.title}
                    </span>
                    <span className="mt-2.5">
                      <DifficultyBadge difficulty={item.difficulty} />
                    </span>
                  </Link>
                ))}
              </div>
            </Section>
          )}
        </div>

        <nav aria-label="Question navigation" className="mt-10 grid gap-2.5 border-t border-hairline pt-5 sm:grid-cols-2">
          {nav.prev ? (
            <Link
              to={`/question/${nav.prev.id}`}
              className="group rounded-lg border border-line bg-surface p-3.5 transition-colors hover:border-accent/30"
            >
              <span className="flex items-center gap-1 text-[10.5px] text-faint">
                <ArrowLeft size={11} /> Previous
              </span>
              <span className="mt-1 line-clamp-2 block text-[12.5px] font-medium text-ink group-hover:text-accent-strong">
                {nav.prev.title}
              </span>
            </Link>
          ) : (
            <div className="hidden sm:block" />
          )}
          {nav.next ? (
            <Link
              to={`/question/${nav.next.id}`}
              className="group rounded-lg border border-line bg-surface p-3.5 text-right transition-colors hover:border-accent/30"
            >
              <span className="flex items-center justify-end gap-1 text-[10.5px] text-faint">
                Next <ArrowRight size={11} />
              </span>
              <span className="mt-1 line-clamp-2 block text-[12.5px] font-medium text-ink group-hover:text-accent-strong">
                {nav.next.title}
              </span>
            </Link>
          ) : (
            <Link
              to={topicPath(question.category, question.topic)}
              className="group rounded-lg border border-line bg-surface p-3.5 text-right transition-colors hover:border-accent/30"
            >
              <span className="flex items-center justify-end gap-1 text-[10.5px] text-faint">
                Back to topic <ArrowRight size={11} />
              </span>
              <span className="mt-1 block text-[12.5px] font-medium text-ink group-hover:text-accent-strong">
                {topicLabel(question.category, question.topic)}
              </span>
            </Link>
          )}
        </nav>
      </article>

      <aside className="hidden xl:block">
        <div className="sticky top-[76px]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-faint">On this page</p>
          <nav aria-label="Table of contents" className="mt-2.5">
            <ul className="border-l border-hairline">
              {sectionList.map((section) => {
                const isActive = active === section.id
                return (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className={`-ml-px block border-l-2 py-[5px] pl-3 text-[11.5px] leading-snug transition-colors ${
                        isActive
                          ? 'border-accent font-medium text-ink'
                          : 'border-transparent text-faint hover:border-line hover:text-muted'
                      }`}
                    >
                      {section.label}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="mt-5 space-y-2 border-t border-hairline pt-4 text-[10.5px] text-faint">
            <div className="flex items-center gap-1.5">
              <Clock size={11} /> {readingTime(question)} minute read
            </div>
            <div className="flex items-center gap-1.5">
              <Lightbulb size={11} /> {question.difficulty}
            </div>
            <div className="flex items-center gap-1.5">
              {completed ? <CheckCircle2 size={11} className="text-emerald-500" /> : <Circle size={11} />}
              {completed ? 'Marked complete' : 'Not completed'}
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-line bg-surface p-3">
            <p className="text-[10.5px] leading-relaxed text-muted">
              Explain this concept to someone else, then mark it complete.
            </p>
            <button
              type="button"
              onClick={() => toggleCompleted(question.id)}
              className={`mt-2 flex w-full items-center justify-center gap-1.5 rounded-md border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                completed
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-line text-muted hover:bg-raised hover:text-ink'
              }`}
            >
              {completed ? <CheckCircle2 size={12} /> : <Circle size={12} />}
              {completed ? 'Completed' : 'Mark complete'}
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}
