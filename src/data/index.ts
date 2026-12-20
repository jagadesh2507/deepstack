import type { Question } from './types'
import { csharpQuestions } from './questions/csharp'
import { sqlQuestions } from './questions/sql'
import { postgresQuestions } from './questions/postgresql'
import { mysqlQuestions } from './questions/mysql'
import { javascriptQuestions } from './questions/javascript'
import { typescriptQuestions } from './questions/typescript'
import { reactQuestions } from './questions/react'
import { backendQuestions } from './questions/backend'
import { patternQuestions } from './questions/patterns'
import { systemDesignQuestions } from './questions/systemdesign'
import { networkingQuestions } from './questions/networking'
import { gitQuestions, dockerQuestions, dsaQuestions } from './questions/tools'
import { categories, categoriesInGroup, categoryById, groups, topicById } from './catalog'

export const questions: Question[] = [
  ...csharpQuestions,
  ...sqlQuestions,
  ...postgresQuestions,
  ...mysqlQuestions,
  ...javascriptQuestions,
  ...typescriptQuestions,
  ...reactQuestions,
  ...backendQuestions,
  ...systemDesignQuestions,
  ...networkingQuestions,
  ...patternQuestions,
  ...gitQuestions,
  ...dockerQuestions,
  ...dsaQuestions,
]

export const questionById = new Map(questions.map((q) => [q.id, q]))

export const questionsByCategory = new Map<string, Question[]>()
for (const q of questions) {
  const list = questionsByCategory.get(q.category) ?? []
  list.push(q)
  questionsByCategory.set(q.category, list)
}

export const topicCounts = new Map<string, number>()
for (const q of questions) {
  const key = `${q.category}/${q.topic}`
  topicCounts.set(key, (topicCounts.get(key) ?? 0) + 1)
}

export const categoryCounts = new Map<string, number>()
for (const q of questions) {
  categoryCounts.set(q.category, (categoryCounts.get(q.category) ?? 0) + 1)
}

export const totalQuestions = questions.length

export const getQuestion = (id: string) => questionById.get(id)

export const topicQuestions = (category: string, topic: string) =>
  questions.filter((q) => q.category === category && q.topic === topic)

export const topicCount = (category: string, topic: string) => topicCounts.get(`${category}/${topic}`) ?? 0

export const categoryQuestions = (category: string) => questionsByCategory.get(category) ?? []

export const categoryTopicCounts = (categoryId: string) => {
  const cat = categoryById.get(categoryId)
  if (!cat) return []
  return cat.topics.map((topic) => ({
    ...topic,
    count: topicCount(categoryId, topic.id),
  }))
}

export function relatedQuestions(q: Question, limit = 3): Question[] {
  const seen = new Set<string>([q.id])
  const result: Question[] = []

  for (const id of q.related ?? []) {
    const candidate = questionById.get(id)
    if (candidate && !seen.has(candidate.id)) {
      seen.add(candidate.id)
      result.push(candidate)
    }
    if (result.length >= limit) return result
  }

  for (const candidate of topicQuestions(q.category, q.topic)) {
    if (!seen.has(candidate.id)) {
      seen.add(candidate.id)
      result.push(candidate)
    }
    if (result.length >= limit) return result
  }

  for (const candidate of categoryQuestions(q.category)) {
    if (!seen.has(candidate.id)) {
      seen.add(candidate.id)
      result.push(candidate)
    }
    if (result.length >= limit) return result
  }

  return result
}

export function neighbours(q: Question): { prev?: Question; next?: Question } {
  const list = categoryQuestions(q.category)
  const index = list.findIndex((item) => item.id === q.id)
  return { prev: index > 0 ? list[index - 1] : undefined, next: index >= 0 ? list[index + 1] : undefined }
}

export const difficultyRank: Record<Question['difficulty'], number> = {
  Beginner: 0,
  Intermediate: 1,
  Advanced: 2,
  Expert: 3,
}

export const difficultyOrder: Question['difficulty'][] = ['Beginner', 'Intermediate', 'Advanced', 'Expert']

export const typeOrder: Question['type'][] = [
  'Conceptual',
  'Coding',
  'Scenario',
  'Debugging',
  'Performance',
  'Architecture',
]

export interface RecommendedTopic {
  category: string
  topic: string
  reason: string
}

export const recommendedTopics: RecommendedTopic[] = [
  { category: 'csharp', topic: 'async', reason: 'Async bugs are a staple of .NET interviews.' },
  { category: 'sql', topic: 'indexes', reason: 'Index reasoning separates juniors from seniors.' },
  { category: 'javascript', topic: 'js-closures', reason: 'Closures power most real-world JS patterns.' },
  { category: 'react', topic: 'react-hooks', reason: 'Hooks and effects dominate React rounds.' },
  { category: 'system-design', topic: 'sd-scalability', reason: 'Scaling trade-offs for senior roles.' },
  { category: 'networking', topic: 'auth', reason: 'Auth questions appear in nearly every API round.' },
]

export const topicPath = (category: string, topic: string) => `/category/${category}/topic/${topic}`

export const categoryPath = (category: string) => `/category/${category}`

export function topicLabel(category: string, topic: string): string {
  return topicById(category, topic)?.name ?? topic
}

export { categories, categoriesInGroup, categoryById, groups, topicById }
