import type { Question } from '../types'

export const typescriptQuestions: Question[] = [
  {
    id: 'typescript-interface-vs-type',
    title: 'TypeScript interface vs type alias: which should you use?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'typescript',
    topic: 'ts-types',
    summary: 'Both describe object shapes. Interfaces can be extended and merged; type aliases can represent unions, tuples and mapped types.',
    explanation: "An `interface` declares an object contract. It can extend other interfaces and be merged through declaration merging, which is useful for augmenting library types.\n\nA `type` alias gives any type a name: unions, intersections, primitives, tuples, mapped and conditional types. It cannot be reopened after declaration. In practice, either works for object shapes; the difference matters for unions and library augmentation.",
    why: "Teams need a consistent convention. Knowing the capabilities prevents awkward workarounds when a union or mapped type is required.",
    internals: "Interfaces are checked more lazily and produce cleaner error messages for recursive types. Type aliases are eagerly expanded in some error output. Declaration merging only applies to interfaces and namespaces, not type aliases. Both are erased at runtime.",
    example: "Use an interface for a public component prop contract, and a type alias for a `Status = 'idle' | 'loading' | 'error'` union.",
    code: `interface User {
  id: string;
  name: string;
}

interface Admin extends User {
  permissions: string[];
}

type Status = 'idle' | 'loading' | 'error';
type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

// Declaration merging (libraries, global augmentation)
interface Window { appVersion: string }`,
    output: "Interfaces describe extensible object contracts; type aliases model unions and computed types.",
    useCases: ["Public API contracts with interfaces.", "Discriminated unions with type aliases.", "Augmenting third-party types."],
    mistakes: ["Using declaration merging accidentally by reusing an interface name.", "Trying to create a union with an interface.", "Mixing conventions randomly across a codebase."],
    followUps: ["What is declaration merging?", "When does an interface produce a better error message?", "How do you extend a union type?"],
    shortAnswer: "Use interfaces for object contracts that may be extended or augmented, and type aliases for unions, tuples, mapped types and computed shapes. For plain object types, either is fine; pick one convention per codebase.",
    related: ['typescript-unknown-vs-any', 'typescript-generics-utility', 'prototypes'],
    tags: ['typescript', 'types', 'interfaces'],
  },
  {
    id: 'typescript-unknown-vs-any',
    title: 'unknown vs any: why is unknown safer?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'typescript',
    topic: 'ts-types',
    summary: '`any` disables type checking; `unknown` accepts any value but requires narrowing before use.',
    explanation: "`any` opts out of the type system: you can read properties, call it, assign it anywhere, and errors surface at runtime. `unknown` is the type-safe counterpart of `any`: any value can be assigned to it, but you must narrow it with `typeof`, `instanceof`, a type guard or validation before using it.\n\nUse `unknown` for data from external sources: JSON, `catch` variables, message payloads and third-party callbacks.",
    why: "Every `any` is a hole in the safety net that spreads through assignments. `unknown` forces a validation step at the boundary, where errors are cheapest to handle.",
    internals: "`any` is assignable to and from every type. `unknown` is assignable from every type but assignable only to `unknown` (and `any`). Control-flow analysis narrows `unknown` through guards. `noImplicitAny` and `useUnknownInCatchVariables` enforce safer defaults.",
    example: "Parsing `JSON.parse` returns `any`; wrap it in a schema validator and return a typed result instead of casting.",
    code: `function parseInput(input: unknown) {
  if (typeof input === 'string') {
    return input.trim();       // narrowed to string
  }
  if (typeof input === 'object' && input !== null && 'id' in input) {
    return String(input.id);   // narrowed property access
  }
  throw new Error('Invalid input');
}

try { /* ... */ }
catch (error: unknown) {
  console.error(error instanceof Error ? error.message : String(error));
}`,
    output: "Values must be checked before use, so runtime errors become explicit branches.",
    useCases: ["API and JSON boundaries.", "Catch clause variables.", "Event and message payloads."],
    mistakes: ["Casting `unknown` to a type without validation, which is just `any` with extra steps.", "Using `any` to silence a compiler error instead of modelling the type.", "Forgetting that `typeof null === 'object'`."],
    followUps: ["What is a type predicate?", "How do you validate external data at runtime?", "What does `noImplicitAny` do?"],
    shortAnswer: "`any` turns off type checking and spreads unsafely. `unknown` accepts any value but requires narrowing before use, making it the right type for untrusted input. Validate at the boundary, then narrow.",
    related: ['typescript-interface-vs-type', 'typescript-generics-utility', 'equality-coercion'],
    tags: ['typescript', 'type-safety', 'narrowing'],
  },
  {
    id: 'typescript-generics-utility',
    title: 'How do generics and utility types make TypeScript APIs reusable?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'typescript',
    topic: 'ts-generics',
    summary: 'Generics preserve the relationship between input and output types; utility types derive new types from existing ones without duplication.',
    explanation: "A generic function or type takes a type parameter, letting one implementation work across types while keeping the concrete type. `identity<T>(value: T): T` returns exactly the input type.\n\nUtility types transform types: `Partial<T>`, `Required<T>`, `Pick<T,K>`, `Omit<T,K>`, `Record<K,V>`, `ReturnType<F>` and `Awaited<T>`. Constraints (`T extends ...`) and `keyof` make them safe.",
    why: "Without generics, reusable code falls back to `any` or overloads. Utility types keep a single source of truth for domain shapes, so changes propagate.",
    internals: "Generics are erased at runtime. Conditional types (`T extends U ? X : Y`), mapped types and `infer` allow type-level computation. Distributive conditional types distribute over unions. Deep utility types can slow the compiler; keep them focused.",
    example: "A `get` helper for a typed store uses `K extends keyof T` so the return type matches the requested key. A form update uses `Partial<User>`.",
    code: `function get<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { id: 'u1', name: 'Asha', age: 30 };
const name = get(user, 'name'); // string
// get(user, 'email');          // compile error

type UserDraft = Partial<User>;
type UserPreview = Pick<User, 'id' | 'name'>;
type UserWithoutAge = Omit<User, 'age'>;
type ById = Record<string, User>;

async function load(): Promise<User> { /* ... */ }
type Loaded = Awaited<ReturnType<typeof load>>; // User`,
    output: "The compiler infers the exact property type and rejects unknown keys.",
    useCases: ["Typed data access and stores.", "Form and update DTOs derived from domain types.", "Reusable React hooks and components."],
    mistakes: ["Over-constraining generics until callers need casts.", "Using `any` inside a generic, erasing the benefit.", "Building deeply recursive types that slow type checking."],
    followUps: ["What does `keyof` produce?", "How does `infer` work?", "When is a generic component better than a union prop?"],
    shortAnswer: "Generics let one implementation preserve the caller's concrete types, and utility types derive new shapes from existing ones. Use constraints and `keyof` to keep them safe, and avoid over-engineering type-level code.",
    related: ['typescript-interface-vs-type', 'typescript-unknown-vs-any', 'react-custom-hooks'],
    tags: ['typescript', 'generics', 'utility-types'],
  },
]
