import type { Difficulty, QuestionType } from '../data/types'

const difficultyStyles: Record<Difficulty, string> = {
  Beginner: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  Intermediate: 'border-sky-500/25 bg-sky-500/10 text-sky-600 dark:text-sky-400',
  Advanced: 'border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400',
  Expert: 'border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400',
}

const difficultyDot: Record<Difficulty, string> = {
  Beginner: 'bg-emerald-500',
  Intermediate: 'bg-sky-500',
  Advanced: 'bg-amber-500',
  Expert: 'bg-rose-500',
}

export function DifficultyBadge({ difficulty, dot = false }: { difficulty: Difficulty; dot?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${difficultyStyles[difficulty]}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${difficultyDot[difficulty]}`} aria-hidden />}
      {difficulty}
    </span>
  )
}

export function TypeBadge({ type }: { type: QuestionType }) {
  return (
    <span className="inline-flex items-center rounded-md border border-line px-1.5 py-0.5 text-[11px] font-medium text-muted">
      {type}
    </span>
  )
}
