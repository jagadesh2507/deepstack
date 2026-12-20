import type { Question } from '../types'

export const javascriptQuestions: Question[] = [
  {
    id: 'var-let-const',
    title: 'var vs let vs const: what is the real difference?',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'javascript',
    topic: 'js-fundamentals',
    summary: '`var` is function-scoped and hoisted as undefined; `let` and `const` are block-scoped with a temporal dead zone. `const` fixes the binding, not the value.',
    explanation: "`var` declarations are scoped to the nearest function and hoisted to the top of it, initialised as `undefined`. `let` and `const` are scoped to the nearest block and exist in a temporal dead zone until their declaration is evaluated.\n\n`const` prevents reassignment of the binding. Objects and arrays declared with `const` can still be mutated.",
    why: "Block scoping and the TDZ eliminate a class of bugs caused by hoisted `var` leaking out of loops and conditionals. `const` makes intent explicit: this reference should not change.",
    internals: "`var` creates a property on the function's variable environment (or the global object at top level). `let` and `const` create bindings in a declarative environment record. The TDZ is enforced by throwing a `ReferenceError` on access before initialisation. Each loop iteration gets a fresh binding for `let`, which is why closures inside loops capture the right value.",
    example: "Three buttons created in a loop with `var` all log the final index; with `let` each logs its own index.",
    code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log('var', i), 0); // 3, 3, 3
}

for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log('let', j), 0); // 0, 1, 2
}

const user = { name: 'Asha' };
user.name = 'Ravi';      // allowed: mutating the object
// user = {};            // TypeError: reassigning the binding`,
    output: "var 3\nvar 3\nvar 3\nlet 0\nlet 1\nlet 2",
    useCases: ["Default to `const`, use `let` when reassignment is needed.", "Avoid `var` in modern code.", "Loop closures with `let`."],
    mistakes: ["Thinking `const` makes an object immutable.", "Accessing a `let` variable before its declaration.", "Redeclaring a `let` variable in the same scope."],
    followUps: ["What is the temporal dead zone?", "How do you make an object truly immutable in JavaScript?", "Why does `let` work inside a loop with closures?"],
    shortAnswer: "`var` is function-scoped and hoisted as undefined; `let` and `const` are block-scoped and cannot be read before declaration. `const` prevents reassignment but not mutation. Use `const` by default and `let` when reassignment is required.",
    related: ['hoisting-tdz', 'closures', 'shallow-deep-copy'],
    tags: ['scope', 'es6', 'fundamentals'],
    ta: {
      title: 'var, let, const — உண்மையான வித்தியாசம் என்ன?',
      summary: 'var function-scoped, hoist ஆகி undefined ஆகும். let, const block-scoped, declare பண்ணும் வரை TDZ. const binding-ஐ மட்டும் fix பண்ணும், value-ஐ இல்ல.',
      shortAnswer: 'Default-ஆ const use பண்ணுங்க, மதிப்பு மாறணும்னா let. var-ஐ modern code-ல avoid பண்ணுங்க. const object-ஐ mutate பண்ணலாம், ஆனா reassign பண்ண முடியாது.',
    },
  },
  {
    id: 'hoisting-tdz',
    title: 'Explain hoisting and the temporal dead zone with an example.',
    difficulty: 'Intermediate',
    type: 'Debugging',
    category: 'javascript',
    topic: 'js-fundamentals',
    summary: 'Function and `var` declarations are hoisted and usable early; `let`/`const` are hoisted but uninitialised, so accessing them first throws.',
    explanation: "Before executing a function, JavaScript registers declarations. Function declarations are fully hoisted and callable before their line. `var` declarations are hoisted but initialised to `undefined`.\n\n`let` and `const` are also hoisted but stay uninitialised until their declaration runs. The period between entering scope and initialisation is the temporal dead zone; access throws `ReferenceError`.",
    why: "Hoisting explains why code order sometimes seems not to matter. The TDZ turns a silent `undefined` bug into a loud error.",
    internals: "The engine creates bindings during the instantiation phase. Function declarations are initialised immediately; `var` bindings are set to `undefined`; lexical bindings are left uninitialised. Class declarations are also lexical and remain in the TDZ until evaluated. Function expressions and arrow functions follow the rules of the variable they are assigned to.",
    example: "Calling a helper declared later in the same file works for function declarations, but calling a `const` arrow function before its definition throws.",
    code: `console.log(hoisted()); // "hoisted" - works
function hoisted() { return 'hoisted'; }

console.log(x); // undefined
var x = 10;

console.log(y); // ReferenceError: Cannot access 'y' before initialization
let y = 20;`,
    output: "\"hoisted\"\nundefined\nReferenceError",
    useCases: ["Understanding errors from code that uses declarations before their definition.", "Avoiding reliance on hoisting in readable code.", "Interview questions about output prediction."],
    mistakes: ["Confusing hoisting of `var` with initialisation.", "Assuming function expressions are hoisted like function declarations.", "Relying on hoisting in production code."],
    followUps: ["Are class declarations hoisted?", "What is the output of `typeof x` for an undeclared variable?", "How does hoisting work inside modules?"],
    shortAnswer: "Hoisting registers declarations before execution. Function declarations and `var` are initialised early (`var` to undefined). `let`, `const` and classes are hoisted but stay in the temporal dead zone until evaluated, so accessing them early throws a ReferenceError.",
    related: ['var-let-const', 'closures', 'this-binding'],
    tags: ['hoisting', 'scope', 'debugging'],
  },
  {
    id: 'closures',
    title: 'What is a closure, and where do you use one in real code?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'javascript',
    topic: 'js-closures',
    summary: 'A closure is a function together with the lexical scope it was created in, so it can keep reading and writing outer variables after that scope returns.',
    explanation: "Functions in JavaScript carry a reference to their lexical environment. A nested function can access variables of its outer function even after the outer function has returned. That combination is a closure.\n\nClosures enable private state, function factories, memoisation, event handlers and hooks. They also explain why variables are shared between callbacks created in the same scope.",
    why: "Closures are the mechanism behind modules, callbacks and most React patterns. Understanding them turns confusing behaviour into predictable rules.",
    internals: "Each function object has an internal `[[Environment]]` reference to the scope where it was created. Variables are kept alive as long as any closure references them, which is why large objects captured by a long-lived closure are not garbage collected. Variables are captured by reference, not by value, unless copied into a new binding.",
    example: "`createCounter()` returns `increment` and `value` functions that share a private `count` nobody else can modify.",
    code: `function createCounter(start = 0) {
  let count = start;
  return {
    increment: () => ++count,
    value: () => count,
  };
}

const counter = createCounter(10);
counter.increment();
counter.increment();
console.log(counter.value()); // 12`,
    output: "12",
    useCases: ["Private state in factory functions.", "Debounce and throttle utilities.", "Memoisation and caching.", "One-time initialisation guards."],
    mistakes: ["Creating closures inside loops with `var`, capturing the same variable.", "Capturing large objects in long-lived closures and causing memory leaks.", "Assuming closures capture a snapshot rather than a live binding."],
    followUps: ["How would you fix the classic loop closure bug?", "How do closures relate to React hooks?", "When can a closure cause a memory leak?"],
    shortAnswer: "A closure is a function that keeps access to its lexical scope after the outer function returns. It is used for private state, factories, debounce and callbacks. Closures capture live bindings, so loop and memory effects need care.",
    related: ['var-let-const', 'this-binding', 'debounce-throttle', 'hoisting-tdz'],
    tags: ['closures', 'scope', 'functions'],
    ta: {
      title: 'Closure-னா என்ன, real code-ல எங்க use பண்றோம்?',
      summary: 'Outer function return ஆன பிறகும் அதோட variables-ஐ inner function access பண்ண முடியும்னா அது closure.',
      shortAnswer: 'Closure = function + அது பிறந்த lexical scope. Private state, debounce, memoisation, event handlers எல்லாமே closure தான். Captured variables reference-ஆ தான் இருக்கும்.',
    },
  },
  {
    id: 'this-binding',
    title: 'How does `this` work in JavaScript, and how do arrow functions change it?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'javascript',
    topic: 'js-closures',
    summary: '`this` depends on how a function is called: as a method, standalone, with `new`, or explicitly. Arrow functions capture `this` lexically.',
    explanation: "For a regular function, `this` is set at call time. Called as `obj.method()`, it is `obj`. Called standalone in non-strict mode, it is the global object (undefined in strict mode and modules). Called with `new`, it is the new object. `call`, `apply` and `bind` set it explicitly.\n\nArrow functions do not have their own `this`; they use the `this` of the enclosing scope at definition time.",
    why: "Most `this` bugs come from passing a method as a callback and losing its receiver. Arrow functions solve that for lexical use but are wrong when you actually need a dynamic receiver.",
    internals: "Regular functions get a `this` binding as part of their execution context. Arrow functions do not, so `this` resolves through the scope chain. Class methods are always strict. A method extracted into a variable (`const fn = obj.method`) loses its receiver.",
    example: "A timer inside a class field that logs the instance needs an arrow function. A method that reads `this.name` passed to `setTimeout` directly logs `undefined`.",
    code: `const user = {
  name: 'Asha',
  regular() { console.log(this.name); },
  arrow: () => console.log(this.name),
};

user.regular();          // Asha
const fn = user.regular;
fn();                    // undefined (this lost)

class Timer {
  seconds = 0;
  start() {
    setInterval(() => this.seconds++, 1000); // arrow keeps this
  }
}`,
    output: "Asha\nundefined",
    useCases: ["Arrow functions for callbacks that should keep the surrounding `this`.", "Regular methods for objects that rely on the call-site receiver.", "Explicit binding with `bind` for event handlers."],
    mistakes: ["Using arrow functions as object methods that need `this`.", "Passing a method as a callback without binding it.", "Using an arrow function as a constructor (it throws)."],
    followUps: ["What is the difference between `call`, `apply` and `bind`?", "Why does `this` differ in strict mode?", "Can you change `this` of an arrow function?"],
    shortAnswer: "`this` for regular functions depends on the call site: receiver, undefined, new instance, or explicit binding. Arrow functions capture `this` from the enclosing scope. Use arrows for callbacks and regular methods when the receiver matters.",
    related: ['closures', 'prototypes', 'hoisting-tdz'],
    tags: ['this', 'functions', 'arrow-functions'],
  },
  {
    id: 'prototypes',
    title: 'Explain prototypal inheritance and the prototype chain.',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'javascript',
    topic: 'js-closures',
    summary: 'Objects inherit properties from a prototype object, and lookups walk up the chain until a property is found or `null` is reached.',
    explanation: "Every JavaScript object has an internal link to a prototype. When you access a property, the engine checks the object, then its prototype, then the prototype's prototype, and so on.\n\nClasses are syntax over this mechanism: methods defined in a class are placed on the prototype so all instances share them. `Object.create(proto)` creates an object with a chosen prototype.",
    why: "Prototypes allow shared behaviour without copying methods into every instance. They also explain how built-ins like arrays and functions get their methods.",
    internals: "The prototype link is exposed as `[[Prototype]]`, readable via `Object.getPrototypeOf(obj)`. `Constructor.prototype` becomes the prototype of instances created with `new`. `instanceof` walks the chain. Changing a prototype after instances exist affects them unless the reference was copied.",
    example: "All arrays share `Array.prototype.map`. Adding a method there makes it available to every array, which is powerful and risky in application code.",
    code: `function Animal(name) { this.name = name; }
Animal.prototype.speak = function () {
  return \`\${this.name} makes a sound\`;
};

class Dog extends Animal {
  speak() { return \`\${this.name} barks\`; }
}

const d = new Dog('Rex');
console.log(d.speak());                    // Rex barks
console.log(d instanceof Animal);          // true
console.log(Object.getPrototypeOf(d) === Dog.prototype); // true`,
    output: "Rex barks\ntrue\ntrue",
    useCases: ["Understanding class methods and inheritance.", "Creating objects with shared behaviour via `Object.create`.", "Polyfilling or inspecting built-in prototypes in tooling."],
    mistakes: ["Modifying built-in prototypes in application code.", "Using arrow functions as class methods via prototype assignment (no `this`).", "Confusing `__proto__` with a property named prototype."],
    followUps: ["What is the difference between `__proto__` and `prototype`?", "How does `instanceof` work?", "What is the prototype of an object created with `{}`?"],
    shortAnswer: "Objects delegate property lookups to their prototype, forming a chain that ends at `null`. Classes and `new` are built on this. Methods live on the prototype and are shared by instances, which saves memory and enables inheritance.",
    related: ['this-binding', 'closures', 'typescript-interface-vs-type'],
    tags: ['prototypes', 'oop', 'classes'],
  },
  {
    id: 'event-loop',
    title: 'Explain the JavaScript event loop, microtasks and macrotasks.',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'javascript',
    topic: 'js-async',
    summary: 'JavaScript runs one call stack. When it empties, all microtasks (promise callbacks) run, then the next macrotask (timer, I/O), then rendering.',
    explanation: "JavaScript is single-threaded for user code. Synchronous code runs on the call stack. Asynchronous callbacks are queued.\n\nAfter the current stack empties, the engine drains the entire microtask queue (promises, `queueMicrotask`, `MutationObserver`). Then it takes one macrotask (timers, I/O, UI events), renders if needed, and repeats. Microtasks queued during microtask processing run before the next macrotask, so an infinite microtask loop starves rendering.",
    why: "Output-ordering questions in interviews and subtle UI freezes both come from this ordering. Knowing the queues lets you predict when callbacks run.",
    internals: "`setTimeout(fn, 0)` is clamped and runs as a macrotask after at least one tick. `requestAnimationFrame` runs before paint. Node.js has a similar loop with phases for timers, I/O and `setImmediate`. `await` resumes as a microtask.",
    example: "Logging inside a promise then after `setTimeout(0)` shows the promise callback first, even though the timer was scheduled earlier.",
    code: `console.log('1');

setTimeout(() => console.log('2'), 0);

Promise.resolve().then(() => console.log('3'));

queueMicrotask(() => console.log('4'));

console.log('5');

// Output: 1, 5, 3, 4, 2`,
    output: "1\n5\n3\n4\n2",
    useCases: ["Predicting async output order.", "Understanding why heavy microtask chains freeze the UI.", "Choosing `setTimeout` to yield to rendering."],
    mistakes: ["Thinking `setTimeout(fn, 0)` runs immediately after the current line.", "Assuming promise callbacks are macrotasks.", "Blocking the main thread with long synchronous work."],
    followUps: ["What runs first: a promise callback or `setTimeout`?", "How does `queueMicrotask` differ from `Promise.resolve().then`?", "Why can `await` in a loop be slow?"],
    shortAnswer: "The event loop runs the call stack to empty, drains all microtasks such as promise callbacks, then runs one macrotask such as a timer or I/O event, and may render in between. That is why promises always resolve before timers.",
    related: ['promises-async-await', 'debounce-throttle', 'react-batching'],
    tags: ['event-loop', 'async', 'microtasks'],
    ta: {
      title: 'JavaScript event loop, microtasks, macrotasks விளக்கம்',
      summary: 'Call stack காலி ஆனதும் எல்லா microtasks (promise callbacks) முடியும், அப்புறம் ஒரு macrotask (timer/I/O), நடுவில rendering.',
      shortAnswer: 'Promise callbacks எப்பவும் setTimeout-க்கு முன்னாடி run ஆகும். அதனால தான் `1, 5, 3, 4, 2` மாதிரி output வரும். நீண்ட synchronous work UI-ஐ freeze பண்ணும்.',
    },
  },
  {
    id: 'promises-async-await',
    title: 'Promises vs async/await: what changes and how do you handle errors?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'javascript',
    topic: 'js-async',
    summary: '`async/await` is syntax over promises that makes asynchronous code read sequentially. Errors are handled with `try/catch`, and independent work should still run in parallel.',
    explanation: "A promise represents a future value with three states: pending, fulfilled or rejected. `.then` and `.catch` register callbacks. `async` functions always return a promise; `await` pauses the function until the awaited promise settles.\n\nSequential `await` statements run one after another. If two requests are independent, start both first and `await Promise.all([...])`. A rejected promise inside `try/catch` is caught like a synchronous throw.",
    why: "Async/await improves readability and stack traces, but it hides the concurrency model. Accidentally awaiting independent calls in sequence is a common performance bug.",
    internals: "Awaiting a promise suspends the async function and queues a microtask to resume it. `Promise.all` rejects as soon as one input rejects; `Promise.allSettled` waits for all and reports each outcome. Unhandled rejections trigger a process-level event and can crash Node.js.",
    example: "Loading a user and their orders in parallel is faster than awaiting the user first when the orders request does not depend on it.",
    code: `async function loadDashboard(userId) {
  try {
    const [user, orders] = await Promise.all([
      fetch(\`/api/users/\${userId}\`).then(r => r.json()),
      fetch(\`/api/users/\${userId}/orders\`).then(r => r.json()),
    ]);
    return { user, orders };
  } catch (err) {
    console.error('Dashboard failed', err);
    throw err;
  }
}`,
    output: "Both requests start together; the function resolves with both results or rejects on failure.",
    useCases: ["Calling APIs and databases in Node.js.", "Loading multiple independent resources in parallel.", "Converting callback APIs to promises with `util.promisify`."],
    mistakes: ["Awaiting independent requests one by one.", "Forgetting to return or await inside `map`, creating unhandled promises.", "Using `.then` without returning so errors are swallowed."],
    followUps: ["What is the difference between `Promise.all` and `Promise.allSettled`?", "How would you add a timeout to a promise?", "What happens to an unhandled promise rejection?"],
    shortAnswer: "A promise is a placeholder for an asynchronous result; async/await is syntax that lets you consume promises with sequential-looking code and try/catch. Use `Promise.all` for independent work and always handle rejections.",
    related: ['event-loop', 'async-await-internals', 'react-useeffect'],
    tags: ['promises', 'async', 'error-handling'],
  },
  {
    id: 'debounce-throttle',
    title: 'Implement debounce and throttle. When do you use each?',
    difficulty: 'Intermediate',
    type: 'Coding',
    category: 'javascript',
    topic: 'js-closures',
    summary: 'Debounce waits until calls stop for a delay; throttle allows at most one call per interval. Both use closures to hold timer state.',
    explanation: "**Debounce** delays execution until the caller has been quiet for `delay` milliseconds. Use it for search-as-you-type, form validation and window resize handlers that should run only after activity settles.\n\n**Throttle** runs the function at most once every `limit` milliseconds. Use it for scroll tracking, mouse movement and button spam protection.",
    why: "These utilities reduce work without changing what the user experiences. They are classic closure exercises because they keep timer state private.",
    internals: "Debounce clears the previous timer on each call and schedules a new one. Throttle can be leading-edge (run immediately, then ignore calls until the interval passes) or trailing-edge. Both return new functions that capture `timer` from the outer scope. Cancellation via `clearTimeout` or a timestamp is important on unmount.",
    example: "A search box that queries on every keystroke sends 15 requests for a 15-character word. Debouncing by 300 ms sends one.",
    code: `function debounce(fn, delay = 300) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function throttle(fn, limit = 200) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= limit) {
      last = now;
      fn.apply(this, args);
    }
  };
}

const search = debounce((q) => console.log('search', q), 300);
search('r'); search('re'); search('react'); // only 'react' runs`,
    output: "search react",
    useCases: ["Search input and autocomplete.", "Saving drafts after typing stops.", "Scroll progress indicators with throttle."],
    mistakes: ["Using an arrow function for the returned function if `this` must be preserved.", "Not cancelling pending timers on unmount, causing state updates after teardown.", "Throttling a function when the user actually needs the final value."],
    followUps: ["How do you add a `cancel` method to debounce?", "What is the difference between leading and trailing throttle?", "How would you do this in React with hooks?"],
    shortAnswer: "Debounce delays execution until calls stop; throttle limits execution to once per interval. Debounce suits search input and resize; throttle suits scroll and repeated events. Both are closures over a private timer.",
    related: ['closures', 'event-loop', 'event-delegation'],
    tags: ['coding', 'closures', 'performance'],
    ta: {
      title: 'Debounce மற்றும் throttle implement பண்ணி, எப்போ use பண்றது?',
      summary: 'Debounce = calls நின்ன பிறகு delay கழித்து ஒரு முறை run ஆகும். Throttle = ஒரு interval-க்கு அதிகபட்சம் ஒரு முறை run ஆகும்.',
      shortAnswer: 'Search input-க்கு debounce, scroll/tracking-க்கு throttle. ரெண்டுமே closure-ல timer state வைத்திருக்கும். Unmount-ல cancel பண்ண மறக்காதீங்க.',
    },
  },
  {
    id: 'shallow-deep-copy',
    title: 'Shallow copy vs deep copy: how do you copy objects safely in JavaScript?',
    difficulty: 'Intermediate',
    type: 'Debugging',
    category: 'javascript',
    topic: 'js-fundamentals',
    summary: 'A shallow copy duplicates only the top level, so nested objects are still shared. Deep copies duplicate every level, with `structuredClone` handling most modern cases.',
    explanation: "The spread operator, `Object.assign` and `Array.prototype.slice` create shallow copies. Nested objects are copied by reference, so mutating a nested object in the copy mutates the original.\n\n`structuredClone()` performs a deep clone of most built-in types, including dates, maps, sets and typed arrays. `JSON.parse(JSON.stringify())` is a common older approach but loses functions, `undefined`, dates become strings and circular references throw.",
    why: "Shared nested references cause bugs where updating a \"copy\" changes state elsewhere. This is especially common in React and Redux-style state updates.",
    internals: "JavaScript assignment always copies values by reference for objects. `structuredClone` uses the HTML structured clone algorithm and supports cycles, but not functions, DOM nodes or class prototypes (classes become plain objects). `Object.freeze` is shallow too.",
    example: "Copying a config object with spread and then changing `copy.database.port` also changes the original's nested database settings.",
    code: `const original = { name: 'app', db: { port: 5432 } };

const shallow = { ...original };
shallow.db.port = 6000;
console.log(original.db.port); // 6000 - shared!

const deep = structuredClone(original);
deep.db.port = 7000;
console.log(original.db.port); // 6000 - independent`,
    output: "6000\n6000",
    useCases: ["Cloning state before mutation.", "Duplicating configuration for tests.", "Undo stacks and snapshots."],
    mistakes: ["Using spread and assuming nested data is independent.", "Using JSON round-tripping on data with dates or cycles.", "Expecting `structuredClone` to preserve class methods."],
    followUps: ["How would you deep clone an object with a function property?", "What does `Object.freeze` actually freeze?", "How does structural sharing work in immutable state libraries?"],
    shortAnswer: "Shallow copies share nested objects, so changes leak back to the original. Deep copies duplicate every level. Use spread for flat objects and `structuredClone` for deep copies of plain data; avoid JSON round-tripping when types matter.",
    related: ['var-let-const', 'react-state-immutability', 'equality-coercion'],
    tags: ['objects', 'immutability', 'debugging'],
  },
  {
    id: 'event-delegation',
    title: 'What is event delegation and why is it useful?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'javascript',
    topic: 'js-dom',
    summary: 'Attach one listener to a parent and use event bubbling with `event.target` to handle events for many children, including future ones.',
    explanation: "DOM events bubble from the target up through ancestors. Event delegation attaches a single listener on a container and inspects the event target to decide what was clicked.\n\nThe listener keeps working for elements added later, and you avoid attaching and removing hundreds of individual handlers.",
    why: "Lists and tables are often re-rendered. Per-item listeners are expensive to manage and leak if not removed. Delegation reduces both memory and bookkeeping.",
    internals: "Bubbling can be stopped with `stopPropagation`. `event.target` is the element that was clicked; `event.currentTarget` is the element the listener is attached to. Use `target.closest(selector)` to find the relevant ancestor. Events like `focus`, `blur`, `mouseenter` and `load` do not bubble, though `focusin`/`focusout` do.",
    example: "A table of 1,000 rows with a delete button per row uses one click listener on the table instead of 1,000 listeners.",
    code: `document.querySelector('#todo-list').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action="delete"]');
  if (!button) return;

  const item = button.closest('li');
  item.remove();
});`,
    output: "Any delete button inside the list removes its item, including buttons added later.",
    useCases: ["Dynamic lists and tables.", "Menus and dropdowns.", "Reducing listener count in large UIs."],
    mistakes: ["Using `event.target` alone when the click lands on an inner icon.", "Assuming non-bubbling events behave the same.", "Forgetting to check that the matched element is inside the container."],
    followUps: ["How does `closest` differ from `matches`?", "Which events do not bubble?", "What is event capturing?"],
    shortAnswer: "Event delegation attaches one listener to a parent and uses bubbling plus `event.target.closest(selector)` to handle child interactions. It reduces listener count and automatically supports dynamically added elements.",
    related: ['debounce-throttle', 'localstorage-cookies', 'react-keys'],
    tags: ['dom', 'events', 'delegation'],
  },
  {
    id: 'localstorage-cookies',
    title: 'localStorage vs sessionStorage vs cookies: how do you choose?',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'javascript',
    topic: 'js-dom',
    summary: 'localStorage persists per origin, sessionStorage lasts for the tab, and cookies are sent with HTTP requests. Never store sensitive tokens in localStorage.',
    explanation: "`localStorage` stores string key-value pairs per origin with no expiry. `sessionStorage` is cleared when the tab closes. Neither is sent to the server automatically, and both are readable by any script on the page.\n\nCookies are small and sent with matching HTTP requests. `HttpOnly` cookies cannot be read by JavaScript; `Secure` restricts them to HTTPS; `SameSite` controls cross-site sending.",
    why: "The storage choice is a security and UX decision. Tokens in localStorage are exposed to XSS, while cookies need CSRF protection.",
    internals: "Both web storage APIs are synchronous and limited to roughly 5 MB per origin. They throw on quota errors or when blocked by privacy settings, so wrap access in try/catch. Cookies have a 4 KB limit per cookie. HttpOnly cookies mitigate XSS token theft but require CSRF defences.",
    example: "Theme preference, bookmarks and progress are harmless and fit localStorage. A session token belongs in a Secure, HttpOnly, SameSite cookie.",
    code: `// Safe wrapper: storage can be unavailable
function read(key) {
  try { return localStorage.getItem(key); }
  catch { return null; }
}

function write(key, value) {
  try { localStorage.setItem(key, value); return true; }
  catch { return false; }
}

write('theme', 'dark');
console.log(read('theme')); // dark`,
    output: "dark",
    useCases: ["Theme, language and UI preferences in localStorage.", "Draft form data in sessionStorage.", "Authentication cookies with HttpOnly and SameSite."],
    mistakes: ["Storing JWT access tokens in localStorage.", "Assuming localStorage always exists (private mode, disabled storage).", "Exceeding the quota with large JSON blobs."],
    followUps: ["Why is localStorage vulnerable to XSS?", "What does `SameSite=Lax` do?", "When should you use IndexedDB instead?"],
    shortAnswer: "localStorage persists per origin and is readable by scripts; sessionStorage lasts for the tab; cookies are sent with requests and can be HttpOnly and Secure. Use localStorage for harmless preferences and cookies for session credentials.",
    related: ['jwt-authentication', 'xss-prevention', 'event-delegation'],
    tags: ['browser', 'storage', 'security'],
    ta: {
      title: 'localStorage vs sessionStorage vs cookies — எதை எப்போ use பண்றது?',
      summary: 'localStorage origin-க்கு நிரந்தரம், sessionStorage tab மூடும் வரை, cookies request-கூட server-க்கு போகும்.',
      shortAnswer: 'Theme, bookmarks மாதிரி harmless preferences-க்கு localStorage. Login token-ஐ localStorage-ல வைக்காதீங்க — HttpOnly, Secure, SameSite cookie use பண்ணுங்க.',
    },
  },
  {
    id: 'equality-coercion',
    title: 'What is the difference between `==` and `===` in JavaScript?',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'javascript',
    topic: 'js-fundamentals',
    summary: '`===` checks type and value with no coercion. `==` performs type coercion first, producing surprising results.',
    explanation: "Strict equality (`===`) returns true only when both operands have the same type and value. Loose equality (`==`) converts operands to a common type using a complex set of rules before comparing.\n\nSome coercion is intuitive (`'5' == 5`), some is not (`'' == 0`, `null == undefined`, `[] == false`). The only widely accepted use of `==` is checking for `null` or `undefined` together.",
    why: "Implicit coercion hides type errors. Explicit conversion makes intent clear and avoids bugs such as treating an empty string as zero.",
    internals: "`==` follows the abstract equality algorithm: same types compare directly; null and undefined are equal to each other only; numbers and strings convert strings to numbers; booleans convert to numbers; objects convert to primitives via `valueOf` then `toString`. `NaN` is not equal to anything, including itself. `Object.is` differs for `NaN` and `-0`.",
    example: "A form field value is always a string. Comparing it to a number with `==` works by accident until the value is empty, where `'' == 0` is true.",
    code: `console.log(5 == '5');        // true
console.log(5 === '5');       // false
console.log('' == 0);         // true
console.log(null == undefined); // true
console.log(null === undefined); // false
console.log(NaN === NaN);     // false
console.log(Object.is(NaN, NaN)); // true

// Common idiom: nullish check
const value = null;
if (value == null) console.log('null or undefined');`,
    output: "true\nfalse\ntrue\ntrue\nfalse\nfalse\ntrue\nnull or undefined",
    useCases: ["Always prefer `===` and explicit `Number()`, `String()` conversions.", "Use `x == null` to check for null or undefined.", "Use `Object.is` for `NaN` and signed zero comparisons."],
    mistakes: ["Relying on coercion for form values.", "Comparing objects with `===` and expecting structural equality.", "Using `==` with `0`, `''` or `false`."],
    followUps: ["How do you compare two objects by value?", "What is `Object.is` useful for?", "Why is `NaN === NaN` false?"],
    shortAnswer: "`===` compares type and value with no conversion; `==` coerces types first, which produces non-obvious results like `'' == 0`. Use `===` by default, explicit conversions when types differ, and `x == null` only as a nullish check.",
    related: ['shallow-deep-copy', 'typescript-unknown-vs-any', 'var-let-const'],
    tags: ['equality', 'coercion', 'fundamentals'],
  },
]
