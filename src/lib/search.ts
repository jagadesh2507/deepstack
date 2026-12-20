import { questions, categoryById } from '../data'
import type { Question } from '../data/types'

export interface SearchHit {
  question: Question
  score: number
}

const normalise = (value: string) => value.toLowerCase().trim()

const tokens = (value: string) =>
  normalise(value)
    .split(/\s+/)
    .filter((t) => t.length > 1)

/**
 * Lightweight in-memory search. Title matches weigh most, then topic,
 * tags, summary and the full body text.
 */
export function searchQuestions(query: string, limit = 12): SearchHit[] {
  const q = normalise(query)
  if (!q) return []

  const terms = tokens(q)
  const phrase = q
  const hits: SearchHit[] = []

  for (const question of questions) {
    const category = categoryById.get(question.category)
    const topic = category?.topics.find((t) => t.id === question.topic)
    const title = question.title.toLowerCase()
    const summary = question.summary.toLowerCase()
    const topicName = (topic?.name ?? '').toLowerCase()
    const categoryName = (category?.name ?? '').toLowerCase()
    const tags = (question.tags ?? []).join(' ').toLowerCase()
    const body = [question.explanation, question.why, question.internals, question.shortAnswer]
      .join(' ')
      .toLowerCase()

    let score = 0
    if (title.includes(phrase)) score += 60
    if (title.startsWith(phrase)) score += 30
    if (topicName.includes(phrase)) score += 24
    if (categoryName.includes(phrase)) score += 16
    if (tags.includes(phrase)) score += 18
    if (summary.includes(phrase)) score += 14
    if (body.includes(phrase)) score += 6

    let matchedAll = true
    for (const term of terms) {
      let termScore = 0
      if (title.includes(term)) termScore += 20
      if (topicName.includes(term)) termScore += 10
      if (tags.includes(term)) termScore += 8
      if (summary.includes(term)) termScore += 5
      if (body.includes(term)) termScore += 2
      if (termScore === 0) matchedAll = false
      score += termScore
    }

    if (score > 0) {
      if (matchedAll && terms.length > 1) score += 10
      if (question.difficulty.toLowerCase() === phrase) score += 8
      hits.push({ question, score })
    }
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, limit)
}

export function highlightSnippet(text: string, query: string, maxLength = 130): string {
  const q = query.trim().toLowerCase()
  if (!q) return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text
  const index = text.toLowerCase().indexOf(q)
  if (index < 0) return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text
  const start = Math.max(0, index - 40)
  const end = Math.min(text.length, start + maxLength)
  return `${start > 0 ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`
}
