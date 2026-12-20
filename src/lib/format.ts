import type { Question } from '../data/types'

export function readingTime(q: Question): number {
  const codeText = typeof q.code === 'string' ? q.code : q.code?.code
  const text = [q.summary, q.explanation, q.why, q.internals, q.example, q.shortAnswer, codeText]
    .filter(Boolean)
    .join(' ')
  const words = text.split(/\s+/).length
  return Math.max(3, Math.round(words / 180))
}

export function relativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : pluralForm}`
}
