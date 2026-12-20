export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'

export type QuestionType =
  | 'Conceptual'
  | 'Coding'
  | 'Scenario'
  | 'Debugging'
  | 'Performance'
  | 'Architecture'

export interface TanglishContent {
  title?: string
  summary?: string
  shortAnswer?: string
}

export interface CodeSample {
  language: string
  label?: string
  code: string
}

export interface Question {
  /** URL slug, unique across the library */
  id: string
  title: string
  difficulty: Difficulty
  type: QuestionType
  category: string
  topic: string
  summary: string
  /** Detailed explanation, paragraphs separated by a blank line. Inline code in backticks. */
  explanation: string
  why: string
  internals: string
  example?: string
  code?: CodeSample | string
  output?: string
  useCases?: string[]
  mistakes?: string[]
  followUps?: string[]
  shortAnswer: string
  related?: string[]
  tags?: string[]
  /** Tanglish translation, shown when the language switch is on */
  ta?: TanglishContent
}

export interface Topic {
  id: string
  name: string
  description: string
}

export interface Category {
  id: string
  name: string
  group: string
  icon: string
  blurb: string
  topics: Topic[]
  /** True when this is a declared expansion point with no questions yet. */
  planned?: boolean
}

export interface Group {
  id: string
  name: string
}
