import type { Question } from '../types'

export const reactQuestions: Question[] = [
  {
    id: 'react-virtual-dom',
    title: 'How does React render, and what is the virtual DOM really doing?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'react',
    topic: 'react-fundamentals',
    summary: 'React builds a tree of elements, compares the new tree with the previous one during reconciliation, and applies the minimal DOM mutations.',
    explanation: "A render produces a lightweight description of the UI: React elements, which are plain objects. React compares the new element tree with the previous one (reconciliation) and computes the changes needed in the real DOM.\n\nOn the initial render it creates DOM nodes. On updates it diffs the trees, reuses nodes where the type and key match, and patches only changed attributes and text.",
    why: "Direct DOM manipulation is imperative and error-prone. Describing the UI declaratively lets React batch and minimise mutations, and keeps state and view in sync.",
    internals: "React 18 uses the Fiber architecture: work is split into units, can be interrupted, and is committed in phases (render, then commit). The diff assumes different element types produce different trees, and uses keys to match children in lists. React does not diff against a full virtual DOM copy every time; it walks the current and work-in-progress trees.",
    example: "Updating one item's text in a 1,000-row table patches that text node rather than rebuilding the table.",
    code: `function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(c => c + 1)}>
      Clicked {count} times
    </button>
  );
}`,
    output: "Only the button's text node updates on each click.",
    useCases: ["Understanding why keys and component identity matter.", "Debugging unnecessary re-renders.", "Reasoning about concurrent rendering."],
    mistakes: ["Believing React keeps two complete DOM copies and swaps them.", "Thinking state updates mutate the DOM synchronously.", "Assuming the virtual DOM is always faster than direct DOM work."],
    followUps: ["What are the render and commit phases?", "How does reconciliation use element type?", "What is React Fiber?"],
    shortAnswer: "React renders a tree of element descriptions, diffs it against the previous tree, and commits only the necessary DOM changes. The virtual DOM is a programming model for predictable updates, not a guarantee of raw speed.",
    related: ['react-keys', 'react-memo', 'react-batching'],
    tags: ['react', 'rendering', 'reconciliation'],
  },
  {
    id: 'react-keys',
    title: 'Why are keys important in React lists, and why is the array index a bad key?',
    difficulty: 'Intermediate',
    type: 'Debugging',
    category: 'react',
    topic: 'react-fundamentals',
    summary: 'Keys give list items a stable identity across renders. Index keys break identity when the list is reordered or filtered, causing wrong state and DOM reuse.',
    explanation: "During reconciliation React matches children by key and type. A stable key lets it move, reuse or remove the correct DOM nodes and component state.\n\nUsing the array index means the key changes when items move. React then reuses the wrong component instance, so local state, focus or animations attach to the wrong row.",
    why: "Keys are the only signal React has for item identity. Wrong keys produce subtle bugs that are hard to reproduce, especially in inputs and animated lists.",
    internals: "Keys must be unique among siblings, not globally. React uses them in a map for the diff. Components with the same key but a different type are remounted. Keys are not passed as props; use a separate id prop if the component needs it.",
    example: "A sortable task list with an input per row: index keys keep the typed text in the old position after sorting, so the text appears attached to the wrong task.",
    code: `// Bad: index key breaks identity on reorder
{tasks.map((task, index) => (
  <TaskRow key={index} task={task} />
))}

// Good: stable id from the data
{tasks.map(task => (
  <TaskRow key={task.id} task={task} />
))}`,
    output: "Rows keep their own state and DOM nodes when the list changes.",
    useCases: ["Any rendered list or table.", "Animations that depend on item identity.", "Forms with per-row local state."],
    mistakes: ["Using `Math.random()` as a key, remounting everything each render.", "Using index keys for reorderable or filterable lists.", "Duplicating keys among siblings."],
    followUps: ["What happens when a key changes?", "Can keys be used outside lists?", "How do keys affect component state?"],
    shortAnswer: "Keys tell React which list item is which across renders. Use a stable, unique id from the data. Index keys break identity on insert, remove or reorder, causing state and DOM to attach to the wrong item.",
    related: ['react-virtual-dom', 'react-state-immutability', 'event-delegation'],
    tags: ['react', 'lists', 'keys'],
    ta: {
      title: 'React list-ல keys ஏன் முக்கியம், index key ஏன் கெட்டது?',
      summary: 'Keys item identity-ஐ சொல்லும். Index use பண்ணா reorder/filter-ல React தவறான component state-ஐ reuse பண்ணும்.',
      shortAnswer: 'Data-ல இருக்கும் stable id-ஐ key-ஆ use பண்ணுங்க. Index key sort அல்லது delete-ல input state, focus எல்லாம் தவறான row-க்கு போகும்.',
    },
  },
  {
    id: 'react-batching',
    title: 'How does state batching work in React 18?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'react',
    topic: 'react-hooks',
    summary: 'React batches multiple state updates into one render. React 18 batches updates in promises, timeouts and native handlers too, not just events.',
    explanation: "Calling `setState` multiple times in one event does not trigger multiple renders. React collects updates, computes the next state and renders once after the event handler completes.\n\nBefore React 18, batching happened only inside React event handlers. With automatic batching, updates in promises, `setTimeout`, and native event listeners are batched as well.",
    why: "Batching avoids wasted renders and intermediate UI states. Knowing it explains why reading state immediately after `setState` gives the old value.",
    internals: "Updates are queued and scheduled at a priority. `flushSync` opts out and forces a synchronous render, but it hurts performance and should be rare. State updates are applied by functional updaters in order, which is why `setCount(c => c + 1)` twice increments by two.",
    example: "A submit handler that sets loading, data and error in sequence renders once, not three times.",
    code: `function handleClick() {
  setLoading(true);
  setCount(c => c + 1);
  setCount(c => c + 1); // same batch, count +2
  // renders once after the handler
}

async function load() {
  setLoading(true);
  const data = await fetchData();
  setData(data);      // also batched in React 18
  setLoading(false);
}`,
    output: "One render per batch, with the final state applied.",
    useCases: ["Reducing render counts in event handlers.", "Coordinating loading, data and error state.", "Understanding stale reads after `setState`."],
    mistakes: ["Reading state immediately after setting it and expecting the new value.", "Using multiple `useState` calls when one object or reducer is clearer.", "Reaching for `flushSync` to fix a perceived ordering issue."],
    followUps: ["What is an updater function?", "When would `flushSync` be justified?", "How does batching interact with `useEffect`?"],
    shortAnswer: "React queues state updates and renders once per batch. React 18 batches updates in promises, timeouts and native handlers as well. Use functional updaters when the next state depends on the previous one, and never expect state to change immediately after setting it.",
    related: ['react-useeffect', 'react-virtual-dom', 'event-loop'],
    tags: ['react', 'state', 'batching'],
  },
  {
    id: 'react-useeffect',
    title: 'How does useEffect work, and how do you avoid common dependency bugs?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'react',
    topic: 'react-hooks',
    summary: '`useEffect` runs after commit when dependencies change. It is for synchronising with external systems, not for deriving state.',
    explanation: "`useEffect` schedules a side effect after the render is committed. The dependency array controls when it re-runs: no array means every render, an empty array means mount only, and values mean when any of them change.\n\nThe returned cleanup function runs before the next effect and on unmount. It should cancel subscriptions, timers and requests.",
    why: "Effects bridge React's declarative render with imperative APIs: DOM, network, timers and subscriptions. Misusing them for derived state creates loops and redundant renders.",
    internals: "Effects run asynchronously after paint (though before the browser paints in some cases, React may flush earlier). Effects are compared shallowly by dependency identity. In StrictMode development, effects mount, unmount and mount again to surface missing cleanup. `useLayoutEffect` runs synchronously before paint for layout measurements.",
    example: "Subscribing to a WebSocket with a cleanup that closes it, or fetching data with an `AbortController` that cancels on unmount.",
    code: `useEffect(() => {
  const controller = new AbortController();

  async function load() {
    try {
      const res = await fetch(\`/api/users/\${userId}\`, {
        signal: controller.signal,
      });
      setUser(await res.json());
    } catch (err) {
      if (!controller.signal.aborted) setError(err);
    }
  }

  load();
  return () => controller.abort();
}, [userId]);`,
    output: "Refetches when `userId` changes and cancels the stale request.",
    useCases: ["Data fetching and subscriptions.", "Syncing with browser APIs.", "Timers and event listeners."],
    mistakes: ["Omitting dependencies and reading stale values.", "Including objects or functions that change every render, causing loops.", "Setting derived state in an effect instead of computing it during render."],
    followUps: ["When should you use `useLayoutEffect`?", "Why do effects run twice in StrictMode?", "How do you avoid an infinite fetch loop?"],
    shortAnswer: "`useEffect` synchronises with external systems after render and re-runs when dependencies change. Always return cleanup for subscriptions and requests. Derive state during render instead of storing it via an effect.",
    related: ['react-strict-mode', 'react-custom-hooks', 'promises-async-await'],
    tags: ['react', 'hooks', 'effects'],
  },
  {
    id: 'react-usememo-usecallback',
    title: 'When should you use useMemo and useCallback?',
    difficulty: 'Advanced',
    type: 'Performance',
    category: 'react',
    topic: 'react-performance',
    summary: '`useMemo` caches a computed value; `useCallback` caches a function identity. Use them when referential stability matters or computation is genuinely expensive.',
    explanation: "Every render recreates objects and functions. `useMemo(fn, deps)` returns the cached result until dependencies change. `useCallback(fn, deps)` is equivalent to `useMemo(() => fn, deps)` and stabilises a function reference.\n\nThey help when passing props to memoised children, when a function is an effect dependency, or when a calculation is expensive. For cheap calculations, memoisation costs more than it saves.",
    why: "Referential stability prevents unnecessary re-renders and effect re-runs. But blanket memoisation adds dependency management and memory overhead without guaranteed benefit.",
    internals: "React stores the last value and dependency array per hook slot. Dependencies are compared with `Object.is`. Memoisation is not a semantic guarantee: React may discard cached values. The React Compiler can automate much of this in newer tooling.",
    example: "A sorted and filtered table of 10,000 rows benefits from `useMemo`. A memoised child that receives a new inline callback every render benefits from `useCallback`.",
    code: `const visibleRows = useMemo(
  () => rows
    .filter(r => r.name.toLowerCase().includes(query))
    .sort((a, b) => a.name.localeCompare(b.name)),
  [rows, query]
);

const handleSelect = useCallback((id: string) => {
  setSelectedId(id);
}, []);

return <RowList rows={visibleRows} onSelect={handleSelect} />;`,
    output: "Sorting and filtering only rerun when `rows` or `query` changes.",
    useCases: ["Expensive derived data.", "Stable callbacks passed to memoised children.", "Effect dependencies that must not change every render."],
    mistakes: ["Wrapping every value in `useMemo` by default.", "Using an inline object as a dependency, defeating memoisation.", "Forgetting that memoised values still need correct dependencies."],
    followUps: ["Does `useMemo` guarantee the value is cached?", "How does `React.memo` interact with `useCallback`?", "What does the React Compiler change?"],
    shortAnswer: "`useMemo` caches a computed value and `useCallback` caches a function reference. Use them for expensive work or when referential stability affects memoised children or effects. Avoid memoising cheap values without measuring.",
    related: ['react-memo', 'react-virtual-dom', 'react-useeffect'],
    tags: ['react', 'performance', 'memoisation'],
  },
  {
    id: 'react-context',
    title: 'Context vs prop drilling: when should you use React Context?',
    difficulty: 'Intermediate',
    type: 'Scenario',
    category: 'react',
    topic: 'react-state',
    summary: 'Context shares a value with a subtree without passing props through every level. It is for low-frequency, broadly needed values, not a general state manager.',
    explanation: "Prop drilling passes data through intermediate components that do not use it. Context lets a provider expose a value to any descendant.\n\nContext is ideal for theme, locale, authenticated user and a few app-wide services. Every consumer re-renders when the context value changes, so high-frequency state in a single context can be costly. Split contexts or use an external store for that.",
    why: "Context removes accidental coupling to intermediate components. Overusing it hides data flow and creates performance problems.",
    internals: "`createContext` returns a context object. `Provider` stores the current value; consumers read the nearest provider. React compares the value with `Object.is` and notifies consumers. A new object literal as the provider value changes on every render, so memoise it when needed.",
    example: "A theme context exposes `theme` and `toggleTheme` to the whole app. A form's input state stays local instead.",
    code: `const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: PropsWithChildren) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const value = useMemo(
    () => ({ theme, toggle: () => setTheme(t => t === 'dark' ? 'light' : 'dark') }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}`,
    output: "Any descendant can read the theme without prop drilling.",
    useCases: ["Theme and locale.", "Authenticated user and permissions.", "Feature flags and app-wide services."],
    mistakes: ["Putting rapidly changing state in a broad context.", "Passing a new object as the value every render.", "Using context instead of local state for a single component tree."],
    followUps: ["How do you avoid re-renders from context changes?", "When would you choose Zustand or Redux instead?", "Why memoise the provider value?"],
    shortAnswer: "Context avoids prop drilling for values needed across a subtree. Use it for theme, auth and locale. Keep fast-changing state local or in a store, split contexts by concern, and memoise the provider value.",
    related: ['react-state-immutability', 'react-usememo-usecallback', 'react-custom-hooks'],
    tags: ['react', 'context', 'state'],
  },
  {
    id: 'react-controlled-uncontrolled',
    title: 'Controlled vs uncontrolled components: what is the difference?',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'react',
    topic: 'react-state',
    summary: 'Controlled inputs get their value from React state; uncontrolled inputs keep their value in the DOM and are read with a ref or form data.',
    explanation: "A controlled input sets `value` from state and updates it in `onChange`. React is the single source of truth, which makes validation, formatting and conditional logic straightforward.\n\nAn uncontrolled input uses `defaultValue` and lets the DOM own the value. Read it with a ref or `FormData` on submit. This is simpler for large forms or file inputs, where controlling every keystroke adds overhead.",
    why: "The choice affects where the truth lives. Controlled components enable instant validation and dynamic UI; uncontrolled ones reduce re-renders and integrate naturally with native form behaviour.",
    internals: "React attaches a synthetic event system. A controlled input without `onChange` becomes read-only. Uncontrolled inputs are not reset by re-renders unless the key changes. `useRef` gives direct DOM access. React 19 improves form actions and `useFormStatus`.",
    example: "A search box with instant filtering is controlled. A file upload or a large registration form submitted at once can be uncontrolled.",
    code: `// Controlled
const [email, setEmail] = useState('');
<input
  value={email}
  onChange={e => setEmail(e.target.value)}
/>

// Uncontrolled with a ref
const inputRef = useRef<HTMLInputElement>(null);
<input ref={inputRef} defaultValue="asha@example.com" />
<button onClick={() => console.log(inputRef.current?.value)}>Read</button>`,
    output: "The controlled input re-renders on each keystroke; the uncontrolled one does not.",
    useCases: ["Controlled for validation and dependent fields.", "Uncontrolled for file inputs and simple forms.", "FormData for progressively enhanced forms."],
    mistakes: ["Providing `value` without `onChange`, making the input read-only.", "Mixing `value` and `defaultValue` incorrectly.", "Using a ref for state that drives rendering."],
    followUps: ["How do you reset an uncontrolled form?", "What is a synthetic event?", "When would you use `useReducer` for a form?"],
    shortAnswer: "Controlled inputs are driven by React state and re-render on change. Uncontrolled inputs keep state in the DOM and are read via refs or FormData. Use controlled for dynamic behaviour and uncontrolled for simple or very large forms.",
    related: ['react-state-immutability', 'react-batching', 'localstorage-cookies'],
    tags: ['react', 'forms', 'state'],
  },
  {
    id: 'react-memo',
    title: 'How does React.memo work, and why does it sometimes not help?',
    difficulty: 'Intermediate',
    type: 'Performance',
    category: 'react',
    topic: 'react-performance',
    summary: '`React.memo` skips re-rendering when props are shallow-equal. New object, array or function props every render defeat it.',
    explanation: "`React.memo(Component)` wraps a component and compares the previous and next props shallowly. If they are equal, React reuses the last rendered output and skips the render.\n\nIf a parent passes an inline object, array or arrow function, the reference changes each time, so the comparison fails. Stabilise props with `useMemo` and `useCallback`, or pass primitives.",
    why: "Memoisation can cut work in large trees, but it adds comparison cost and complexity. It should follow measurement, not habit.",
    internals: "The default comparison uses `Object.is` on each prop. A custom `areEqual` function can compare deeply, but it runs on every render and can be expensive. Context changes still re-render memoised components that consume the context. `memo` does not prevent the component's own state updates.",
    example: "A heavy chart component receives `data` and `onSelect`. Memoise both in the parent so the chart only re-renders when data or the handler actually changes.",
    code: `const Chart = memo(function Chart({ data, onSelect }) {
  return <Canvas data={data} onSelect={onSelect} />;
});

function Dashboard({ rows }) {
  const [range, setRange] = useState('7d');
  const data = useMemo(() => aggregate(rows, range), [rows, range]);
  const onSelect = useCallback((id: string) => select(id), []);

  return <Chart data={data} onSelect={onSelect} />;
}`,
    output: "The chart re-renders only when its memoised props change.",
    useCases: ["Expensive charts, editors and virtualised lists.", "Pure presentational components in large trees.", "Preventing re-renders from unrelated parent state."],
    mistakes: ["Wrapping every component in `memo` without profiling.", "Passing inline callbacks and objects to a memoised component.", "Using a deep custom comparator that costs more than rendering."],
    followUps: ["How do you profile React re-renders?", "Does `memo` stop context updates?", "What is the React Compiler's role here?"],
    shortAnswer: "`React.memo` skips rendering when props are shallow-equal. It only helps if props are referentially stable, so pair it with `useMemo` and `useCallback`. Profile first; memoisation is not free.",
    related: ['react-usememo-usecallback', 'react-virtual-dom', 'react-keys'],
    tags: ['react', 'performance', 'memo'],
  },
  {
    id: 'react-custom-hooks',
    title: 'How do custom hooks work, and what makes a good one?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'react',
    topic: 'react-hooks',
    summary: 'A custom hook is a function starting with `use` that composes built-in hooks and returns reusable stateful logic.',
    explanation: "Custom hooks let you extract logic that uses state, effects or context. They are not a separate React feature: they are ordinary functions that follow the rules of hooks and can call other hooks.\n\nA good hook has a focused purpose, a clear API, stable return shapes and proper cleanup. It should not hide surprising side effects or depend on a specific component structure.",
    why: "Hooks make stateful logic shareable without render props or higher-order components. They keep components focused on composition and presentation.",
    internals: "Hooks are tracked per component instance in a linked list of hook slots. Custom hooks share the calling component's state slots, so each call site gets independent state. The `use` prefix lets the linter enforce the rules of hooks. Hooks must be called unconditionally at the top level.",
    example: "`useDebouncedValue`, `useLocalStorage`, `useFetch` and `useMediaQuery` are common reusable hooks.",
    code: `function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

// Usage
const [query, setQuery] = useState('');
const debouncedQuery = useDebouncedValue(query, 300);`,
    output: "The returned value updates only after typing pauses.",
    useCases: ["Debounced search.", "Local storage-backed state.", "Media queries and online status.", "Data fetching abstractions."],
    mistakes: ["Calling hooks conditionally inside the custom hook.", "Returning a new object every render without memoising when consumers depend on identity.", "Hiding global side effects inside a hook used in many places."],
    followUps: ["What are the rules of hooks?", "How do two components using the same hook stay independent?", "Should data fetching live in a custom hook?"],
    shortAnswer: "A custom hook is a function that composes built-in hooks to share stateful logic. It must follow the rules of hooks, have a focused API and clean up its effects. Each component using it gets independent state.",
    related: ['react-useeffect', 'react-context', 'typescript-generics-utility'],
    tags: ['react', 'hooks', 'reuse'],
  },
  {
    id: 'react-strict-mode',
    title: 'Why does React StrictMode run effects twice in development?',
    difficulty: 'Advanced',
    type: 'Debugging',
    category: 'react',
    topic: 'react-hooks',
    summary: 'StrictMode intentionally mounts, unmounts and remounts components in development to expose effects that are not resilient to cleanup.',
    explanation: "In development, StrictMode double-invokes render functions and runs effects with an extra setup/cleanup cycle. This is not a bug and does not happen in production.\n\nThe goal is to surface missing cleanup, unsafe side effects and components that break when remounted, which is exactly what future React features such as offscreen rendering may do.",
    why: "If an effect subscribes or starts a request without cleanup, the double run reveals the leak. Catching it in development prevents real bugs later.",
    internals: "React 18's StrictMode simulates unmount and remount for effects. Refs and state are preserved during the simulated remount. Double rendering helps detect impure render logic. Third-party libraries that are not remount-safe may need configuration or fixes.",
    example: "A WebSocket subscription without cleanup opens two sockets in development. Adding a cleanup closes the first.",
    code: `useEffect(() => {
  const socket = new WebSocket(url);
  socket.onmessage = handleMessage;

  return () => {
    socket.close();       // required for StrictMode and real unmounts
  };
}, [url]);`,
    output: "Only one active connection remains after the simulated remount.",
    useCases: ["Debugging duplicate requests and subscriptions.", "Preparing components for future React features.", "Writing idempotent effects."],
    mistakes: ["Disabling StrictMode to hide the symptom.", "Guarding effects with a ref to avoid the second run instead of adding cleanup.", "Assuming the double run happens in production."],
    followUps: ["Does StrictMode double-invoke reducers?", "How do you handle non-idempotent effects?", "What is the offscreen rendering proposal?"],
    shortAnswer: "StrictMode intentionally double-invokes renders and effects in development to expose missing cleanup and unsafe side effects. Fix the effect rather than removing StrictMode; production behaviour is unaffected.",
    related: ['react-useeffect', 'react-custom-hooks', 'react-batching'],
    tags: ['react', 'strict-mode', 'debugging'],
  },
  {
    id: 'react-error-boundaries',
    title: 'How do error boundaries work in React?',
    difficulty: 'Advanced',
    type: 'Architecture',
    category: 'react',
    topic: 'react-state',
    summary: 'An error boundary is a component that catches render, lifecycle and constructor errors in its subtree and shows a fallback instead of unmounting the app.',
    explanation: "An error boundary implements `static getDerivedStateFromError` or `componentDidCatch`. When a descendant throws during rendering, the boundary catches it and renders a fallback UI.\n\nError boundaries do not catch errors in event handlers, asynchronous code, server-side rendering or the boundary itself. Those need try/catch or a global handler.",
    why: "Without boundaries, one broken widget blanks the whole page. Boundaries isolate failure and keep the rest of the app usable.",
    internals: "React unwinds the tree to the nearest boundary and discards the failed subtree's state. `componentDidCatch` receives error info for logging. In development, errors still appear in the console and the overlay. There is no built-in hook version; use a class or a library wrapper.",
    example: "A dashboard wraps each widget in its own boundary, so a failing chart shows an error card while the rest of the dashboard keeps working.",
    code: `class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    reportError(error, info);
  }

  render() {
    return this.state.hasError
      ? <ErrorCard onRetry={() => this.setState({ hasError: false })} />
      : this.props.children;
  }
}`,
    output: "A failing child renders the fallback; siblings continue to work.",
    useCases: ["Isolating dashboard widgets.", "Protecting a route outlet.", "Reporting production render errors."],
    mistakes: ["Expecting boundaries to catch event handler or async errors.", "Wrapping the entire app in one boundary and losing all isolation.", "Not providing a retry or navigation path in the fallback."],
    followUps: ["Why can't hooks be error boundaries?", "How do you catch async errors?", "What does React do with the failed subtree's state?"],
    shortAnswer: "Error boundaries catch render-time errors in their subtree and show a fallback, preventing a full app crash. They do not catch event handler or async errors. Place them around independent regions and log the captured error.",
    related: ['react-context', 'react-virtual-dom', 'react-useeffect'],
    tags: ['react', 'errors', 'resilience'],
  },
  {
    id: 'react-state-immutability',
    title: 'Why must React state be updated immutably?',
    difficulty: 'Intermediate',
    type: 'Debugging',
    category: 'react',
    topic: 'react-state',
    summary: 'React compares state by reference. Mutating an object in place keeps the same reference, so React may skip the update or miss changed values.',
    explanation: "When you call `setState`, React compares the new value with the previous one using `Object.is`. If you mutate an array or object and pass the same reference back, the comparison sees no change.\n\nImmutable updates create a new reference, so React knows the state changed. They also make time-travel debugging, memoisation and effect dependency checks reliable.",
    why: "Immutable updates prevent an entire class of bugs where the UI does not reflect the data. They also enable safe comparisons in memoised components and selectors.",
    internals: "`useState` stores the current value per hook slot. The updater may bail out if the value is identical. Nested objects need to be copied at each changed level (structural sharing). Libraries like Immer allow a mutable-looking API that produces immutable results.",
    example: "Pushing into an array with `items.push(x)` then calling `setItems(items)` does not re-render. `setItems([...items, x])` does.",
    code: `// Wrong: mutates the same array
items.push(newItem);
setItems(items);

// Correct: new array reference
setItems(prev => [...prev, newItem]);

// Correct: update one object in a list
setRows(prev => prev.map(row =>
  row.id === id ? { ...row, done: !row.done } : row
));`,
    output: "The correct versions trigger a render with the updated value.",
    useCases: ["Lists, tables and nested forms.", "Undo/redo and time travel.", "Memoised selectors and components."],
    mistakes: ["Mutating state directly and calling the setter with the same reference.", "Deep-cloning the entire state on every small update.", "Forgetting to copy nested objects when changing a nested field."],
    followUps: ["What is structural sharing?", "How does Immer help?", "Why does `setState` sometimes not re-render?"],
    shortAnswer: "React detects state changes by reference. Mutating in place keeps the same reference, so renders and memoisation can miss the change. Always create new objects and arrays, copying only the path that changed.",
    related: ['shallow-deep-copy', 'react-keys', 'react-memo'],
    tags: ['react', 'immutability', 'state'],
    ta: {
      title: 'React state-ஐ ஏன் immutable-ஆ update பண்ணணும்?',
      summary: 'React reference-ஐ வைத்து compare செய்யும். Object/array-ஐ mutate செய்து அதே reference-ஐ கொடுத்தா update தெரியாது.',
      shortAnswer: '`push` பண்ணி அதே array-ஐ set பண்ணாதீங்க. `[...items, x]` மாதிரி புது reference கொடுங்க. Nested update-க்கு map + spread use பண்ணுங்க.',
    },
  },
]
