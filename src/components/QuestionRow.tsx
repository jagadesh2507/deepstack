import { Link } from 'react-router-dom'
import { Bookmark, CheckCircle2, Circle, ArrowUpRight } from 'lucide-react'
import type { Question } from '../data/types'
import { categoryById, topicLabel } from '../data'
import { useAppState } from '../state/AppState'
import { DifficultyBadge, TypeBadge } from './Badges'
import { readingTime } from '../lib/format'

export function QuestionRow({ question, showCategory = true }: { question: Question; showCategory?: boolean }) {
  const { isBookmarked, toggleBookmark, isCompleted, toggleCompleted } = useAppState()
  const bookmarked = isBookmarked(question.id)
  const completed = isCompleted(question.id)
  const category = categoryById.get(question.category)

  return (
    <div className="group relative flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-raised/50 sm:px-5">
      {completed && <span className="absolute inset-y-3 left-0 w-[2px] rounded-full bg-emerald-500/70" aria-hidden />}
      <Link to={`/question/${question.id}`} className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-faint">
          {showCategory && category && (
            <>
              <span>{category.name}</span>
              <span aria-hidden>/</span>
            </>
          )}
          <span>{topicLabel(question.category, question.topic)}</span>
        </div>
        <h2 className="mt-1 pr-16 text-[14.5px] font-medium leading-snug text-ink group-hover:text-accent-strong sm:pr-24">
          {question.title}
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <DifficultyBadge difficulty={question.difficulty} dot />
          <TypeBadge type={question.type} />
          <span className="text-[11.5px] text-faint">{readingTime(question)} min read</span>
        </div>
      </Link>

      <div className="absolute right-3 top-3 flex items-center gap-0.5 sm:right-4">
        <button
          type="button"
          onClick={() => toggleBookmark(question.id)}
          className={`btn-icon h-8 w-8 ${bookmarked ? 'text-accent' : ''}`}
          aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark question'}
          aria-pressed={bookmarked}
          title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
        >
          <Bookmark size={15} fill={bookmarked ? 'currentColor' : 'none'} />
        </button>
        <button
          type="button"
          onClick={() => toggleCompleted(question.id)}
          className={`btn-icon h-8 w-8 ${completed ? 'text-emerald-500' : ''}`}
          aria-label={completed ? 'Mark as not completed' : 'Mark as completed'}
          aria-pressed={completed}
          title={completed ? 'Completed' : 'Mark completed'}
        >
          {completed ? <CheckCircle2 size={16} /> : <Circle size={16} />}
        </button>
        <Link
          to={`/question/${question.id}`}
          className="btn-icon hidden h-8 w-8 sm:inline-flex"
          aria-label="Open question"
          tabIndex={-1}
        >
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </div>
  )
}
