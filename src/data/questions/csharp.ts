import type { Question } from '../types'

export const csharpQuestions: Question[] = [
  {
    id: 'value-types-vs-reference-types',
    title: 'What is the difference between value types and reference types in C#?',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'csharp-fundamentals',
    summary: 'Value types hold their data directly, reference types hold a pointer to an object on the heap. The difference drives copying, equality and null behaviour.',
    explanation: "A value type variable contains the actual data. Assigning it to another variable copies the bytes, so changing one copy never changes the other. Structs, enums and the built-in numeric types are value types.\n\nA reference type variable contains a reference to an object allocated on the managed heap. Assigning it copies the reference, not the object, so two variables can point at the same instance. Classes, interfaces, arrays, delegates and strings are reference types.",
    why: "The CLR needs two models because small, short-lived data (an int, a coordinate) is expensive to allocate on the heap. Value types avoid allocation and garbage collection pressure, while reference types enable shared identity, polymorphism and nullability.",
    internals: "Value types live wherever their container lives: on the stack for locals, inline inside an object for fields, or inside an array's buffer. Reference type objects always live on the heap and are tracked by the GC. Boxing converts a value type into an object wrapper on the heap; unboxing copies the value back out. A struct passed by value is copied, which is why large structs can cost more than a class reference.",
    example: "A `Point` struct is ideal for small coordinates: copying two integers is cheap and each caller owns its own value. A `Customer` class is better when many parts of the app must observe the same instance.",
    code: `struct Point { public int X, Y; }
class Customer { public string Name = ""; }

var p1 = new Point { X = 1 };
var p2 = p1;
p2.X = 99;
Console.WriteLine(p1.X);   // 1

var c1 = new Customer { Name = "Asha" };
var c2 = c1;
c2.Name = "Ravi";
Console.WriteLine(c1.Name); // Ravi`,
    output: "1\nRavi",
    useCases: ["Structs for small immutable values such as money, coordinates or identifiers.", "Classes for entities that need identity, inheritance or shared mutation.", "`readonly struct` for allocation-free APIs."],
    mistakes: ["Assuming `string` is a value type because it behaves like one; it is a reference type with value equality.", "Mutating a struct returned from a property, which mutates a copy.", "Making large structs that get copied on every method call."],
    followUps: ["Where exactly does a value type live when it is a field of a class?", "What is boxing and how can it hurt performance in a loop?", "Why are strings immutable?"],
    shortAnswer: "Value types store data inline and are copied on assignment; reference types store a reference to a heap object and are shared. Structs and primitives are value types, classes and strings are reference types. Choose structs for small immutable values and classes when identity or polymorphism matters.",
    related: ['struct-vs-class', 'string-vs-stringbuilder', 'equality-in-csharp'],
    tags: ['types', 'memory', 'clr'],
    ta: {
      title: 'C#-ல value type மற்றும் reference type-க்கு என்ன வித்தியாசம்?',
      summary: 'Value type data-வை நேரடியாக வைத்திருக்கும், reference type heap-ல இருக்கும் object-க்கு pointer வைத்திருக்கும்.',
      shortAnswer: 'Value type assign பண்ணும்போது data copy ஆகும்; reference type-ல reference மட்டும் copy ஆகும், இரண்டும் ஒரே object-ஐ பார்க்கும். சின்ன immutable values-க்கு struct, identity தேவைப்பட்டா class.',
    },
  },
  {
    id: 'string-vs-stringbuilder',
    title: 'Why is string concatenation in a loop slow, and when should you use StringBuilder?',
    difficulty: 'Beginner',
    type: 'Performance',
    category: 'csharp',
    topic: 'csharp-fundamentals',
    summary: 'Strings are immutable, so every `+=` allocates a new string and copies the old one. StringBuilder appends into a growable buffer instead.',
    explanation: "A `string` in .NET is immutable: once created, its characters cannot change. `result += item` creates a brand-new string containing both parts and abandons the previous one. In a loop of n appends this copies roughly 1 + 2 + ... + n characters and allocates n strings, which is O(n²) work and heavy GC pressure.\n\n`StringBuilder` keeps a mutable character buffer. Appends write into spare capacity and only resize occasionally, so building the same text is O(n). Call `ToString()` once at the end.",
    why: "Immutability makes strings safe to share across threads, usable as dictionary keys and cheap to pass around without defensive copies. StringBuilder exists to opt out of that cost when many mutations are required.",
    internals: "StringBuilder starts with a default capacity (16 characters) and doubles it when full, copying the buffer. You can pre-size it with `new StringBuilder(capacity)` to avoid resizes. Modern compilers optimise simple concatenation of literals into a single string, but they cannot optimise a runtime loop.",
    example: "Building a CSV line, a SQL `IN` clause, an HTML fragment or a log message from many parts inside a loop.",
    code: `// Slow: allocates a new string each iteration
string result = "";
for (int i = 0; i < 10_000; i++)
    result += i + ",";

// Fast: one growable buffer
var sb = new StringBuilder(64_000);
for (int i = 0; i < 10_000; i++)
    sb.Append(i).Append(',');
string csv = sb.ToString();`,
    output: "Both produce the same CSV text; the StringBuilder version allocates far less.",
    useCases: ["Building large strings in loops.", "Composing SQL, CSV or HTML in application code.", "Log message assembly in hot paths."],
    mistakes: ["Using StringBuilder for two or three concatenations, where interpolation is clearer and fast enough.", "Calling `ToString()` inside the loop, which recreates the cost.", "Forgetting to pre-size when the final length is known."],
    followUps: ["How does string interning work?", "What does `string.Intern` do and when is it risky?", "How would you measure allocations here?"],
    shortAnswer: "Strings are immutable, so concatenating in a loop allocates and copies on every iteration. StringBuilder mutates an internal buffer and converts to a string once, making repeated appends linear instead of quadratic.",
    related: ['value-types-vs-reference-types', 'list-capacity-performance', 'linq-deferred-execution'],
    tags: ['strings', 'performance', 'allocations'],
    ta: {
      title: 'Loop-ல string concatenation ஏன் slow, StringBuilder எப்போ use பண்ணணும்?',
      summary: 'String immutable, அதனால் `+=` ஒவ்வொரு முறையும் புது string allocate பண்ணி copy செய்யும். StringBuilder ஒரே buffer-ல append செய்யும்.',
      shortAnswer: 'நிறைய appends இருந்தா StringBuilder use பண்ணுங்க, கடைசியில ஒரு முறை ToString(). ரெண்டு மூணு concatenation-க்கு interpolation போதும்.',
    },
  },
  {
    id: 'equality-in-csharp',
    title: 'Explain `==`, `Equals`, and `ReferenceEquals` in C#.',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'csharp-fundamentals',
    summary: '`==` is an overloadable operator, `Equals` is a virtual method for value equality, and `ReferenceEquals` checks object identity only.',
    explanation: "`==` is resolved at compile time based on the static types. For value types it compares values; for reference types it compares references unless the type overloads the operator (as `string` does).\n\n`Equals(object)` is a virtual method. Types override it to define value equality, and `IEquatable<T>` provides a strongly typed overload. `ReferenceEquals(a, b)` always compares object identity and ignores any overrides.",
    why: "Different call sites need different questions answered: \"are these the same object?\" versus \"do these represent the same value?\". Making equality virtual lets domain types define what sameness means while collections and dictionaries rely on it.",
    internals: "The default `object.Equals` calls `ReferenceEquals`. Overriding `Equals` requires overriding `GetHashCode` so hash-based collections stay correct. `string` overrides both and also overloads `==` to compare contents. For structs, the default `Equals` uses reflection-based field comparison, which is slow; implement `IEquatable<T>` for performance.",
    example: "Two `Customer` objects loaded from the database are different instances but may represent the same customer if their `Id` values match. That is a value-equality decision for the domain type.",
    code: `var a = new string('x', 3);
var b = new string('x', 3);

Console.WriteLine(a == b);              // True  (string overloads ==)
Console.WriteLine(a.Equals(b));         // True  (value equality)
Console.WriteLine(ReferenceEquals(a, b)); // False (different objects)

object o1 = 42, o2 = 42;
Console.WriteLine(o1 == o2);            // False (reference comparison)
Console.WriteLine(o1.Equals(o2));       // True  (boxed value equality)`,
    output: "True\nTrue\nFalse\nFalse\nTrue",
    useCases: ["Overriding equality on value objects such as money or identifiers.", "Using records, which generate value equality automatically.", "Choosing the right comparison in dictionary keys and tests."],
    mistakes: ["Overriding `Equals` without `GetHashCode`, breaking `Dictionary` lookups.", "Using `==` on `object`-typed references and expecting value comparison.", "Comparing floating-point values with `==`."],
    followUps: ["What does a record generate for equality?", "Why must `GetHashCode` be consistent with `Equals`?", "What is the difference between `IEquatable<T>` and `IComparable<T>`?"],
    shortAnswer: "`==` is an operator resolved by static type and can be overloaded; `Equals` is a virtual method for value equality; `ReferenceEquals` checks identity. When overriding equality, always override `GetHashCode` too, or hash-based collections will misbehave.",
    related: ['value-types-vs-reference-types', 'dictionary-internals', 'struct-vs-class'],
    tags: ['equality', 'operators', 'records'],
  },
  {
    id: 'struct-vs-class',
    title: 'When would you choose a struct over a class?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'csharp-fundamentals',
    summary: 'Choose a struct for small, immutable, value-like data with no identity; choose a class for behaviour, inheritance and shared references.',
    explanation: "A struct is a value type: it is copied on assignment, cannot inherit from another type, and cannot be null unless wrapped in `Nullable<T>`. A class is a reference type with heap allocation, inheritance and reference semantics.\n\nMicrosoft's guidance: a struct should represent a single value, be small (roughly 16–24 bytes), immutable, and not require boxing. Good examples are `DateTime`, `Guid`, `decimal` and a `Money` type. A customer, order or service is a class.",
    why: "Structs remove heap allocation and GC pressure for tiny values, and they make copying explicit. Classes provide identity and polymorphism, which most domain models need.",
    internals: "Structs inherit from `System.ValueType` and cannot be used as a base class. The default struct constructor zeroes all fields. Mutating a struct through a readonly field or property returns a copy, a classic bug. Large structs are expensive to pass and return because the whole value is copied.",
    example: "A `Money` struct with amount and currency is copied safely, compares by value and never shares mutable state. An `Order` class is referenced by many services and has identity.",
    code: `readonly struct Money : IEquatable<Money>
{
    public decimal Amount { get; }
    public string Currency { get; }
    public Money(decimal amount, string currency)
        => (Amount, Currency) = (amount, currency);

    public bool Equals(Money other)
        => Amount == other.Amount && Currency == other.Currency;
    public override bool Equals(object? o) => o is Money m && Equals(m);
    public override int GetHashCode() => HashCode.Combine(Amount, Currency);
}

var price = new Money(499m, "INR");`,
    output: "A value type with value equality and no heap allocation for the value itself.",
    useCases: ["Small domain values: money, coordinates, ranges, strongly typed IDs.", "High-performance code that must avoid allocations.", "Interop with native code and fixed-size buffers."],
    mistakes: ["Creating a mutable struct, which leads to lost updates on copies.", "Using a struct larger than a few words, making copies expensive.", "Assuming structs are always on the stack; fields and arrays store them inline on the heap."],
    followUps: ["What is a `readonly struct` and why does it help?", "What is `ref struct` and what are its restrictions?", "How does boxing affect a struct used as an interface?"],
    shortAnswer: "Use a struct for small, immutable values with no identity, such as money or coordinates. Use a class for entities with identity, inheritance or shared mutable state. Keep structs small and immutable to avoid copy costs and mutation bugs.",
    related: ['value-types-vs-reference-types', 'equality-in-csharp', 'generic-constraints'],
    tags: ['structs', 'design', 'memory'],
  },
  {
    id: 'oop-pillars',
    title: 'Explain the four pillars of OOP with C# examples.',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'oop',
    summary: 'Encapsulation protects invariants, abstraction hides detail, inheritance reuses a contract, and polymorphism lets one call site handle many implementations.',
    explanation: "Encapsulation keeps state private and exposes behaviour through a controlled API, so invariants cannot be broken from outside. Abstraction exposes what an object does, not how. Inheritance derives a specialised type from a base type. Polymorphism allows a base reference to invoke derived behaviour through virtual dispatch.\n\nIn C#, properties, access modifiers and interfaces are the main tools for these ideas. Composition is often preferred over deep inheritance hierarchies.",
    why: "These pillars exist to manage change. A well-encapsulated class can change its internals without breaking callers; an abstract contract lets new implementations plug in without editing call sites.",
    internals: "Polymorphism in C# is implemented with virtual method tables. A virtual call looks up the most-derived override at runtime. Non-virtual methods are bound at compile time. Interfaces use interface dispatch maps, which the JIT can devirtualise when it can prove the concrete type.",
    example: "A payment service depends on `IPaymentProcessor`. Card, UPI and wallet implementations can be added without changing checkout logic.",
    code: `public interface IPaymentProcessor
{
    void Pay(decimal amount);
}

public class CardProcessor : IPaymentProcessor
{
    public void Pay(decimal amount) => Console.WriteLine($"Card: {amount}");
}

public class Checkout
{
    private readonly IPaymentProcessor _processor;
    public Checkout(IPaymentProcessor processor) => _processor = processor;
    public void Complete(decimal total) => _processor.Pay(total);
}

new Checkout(new CardProcessor()).Complete(499);`,
    output: "Card: 499",
    useCases: ["Designing pluggable payment, notification or storage providers.", "Hiding persistence details behind repositories.", "Modelling domain hierarchies without leaking state."],
    mistakes: ["Confusing abstraction with inheritance; an interface is often enough.", "Exposing public setters that let callers break invariants.", "Building deep inheritance trees for code reuse instead of composing."],
    followUps: ["Why is composition often preferred over inheritance?", "What is the difference between an abstract class and an interface?", "How does the Liskov substitution principle relate to polymorphism?"],
    shortAnswer: "Encapsulation hides state behind behaviour, abstraction exposes a contract, inheritance derives specialised types, and polymorphism dispatches a single call to the right implementation. In practice, interfaces plus dependency injection provide most of the flexibility teams need.",
    related: ['abstract-class-vs-interface', 'solid-principles', 'virtual-override-new'],
    tags: ['oop', 'design'],
  },
  {
    id: 'abstract-class-vs-interface',
    title: 'Abstract class vs interface: how do you choose?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'oop',
    summary: 'An abstract class shares state and implementation across a family; an interface defines a capability that unrelated types can implement.',
    explanation: "An abstract class can contain fields, constructors, implemented methods and abstract members. A class can inherit only one base class. An interface declares a contract and, since C# 8, can include default implementations, but it holds no instance state.\n\nUse an abstract class when derived types are genuinely a specialised version of the base and share implementation. Use an interface when unrelated types must expose the same capability, or when you need multiple inheritance of contracts.",
    why: "The choice affects coupling. A base class couples subclasses to its implementation and consumes the single inheritance slot. An interface keeps implementations independent and makes testing with fakes trivial.",
    internals: "Interfaces are implemented through an interface map: the runtime resolves the method for the concrete type. Default interface methods are dispatched virtually but cannot access instance fields. Abstract classes participate in the normal vtable and can define constructors and protected state.",
    example: "`Stream` is an abstract class because all streams share buffering and position logic. `IDisposable` is an interface because any type, from a file to a database connection, may need deterministic cleanup.",
    code: `public abstract class ReportExporter
{
    protected abstract void Write(Stream target);
    public void Export(string path)
    {
        using var file = File.Create(path);
        Write(file);            // shared template method
    }
}

public interface IAuditable
{
    DateTime CreatedAt { get; }
}

public class PdfExporter : ReportExporter, IAuditable
{
    public DateTime CreatedAt { get; } = DateTime.UtcNow;
    protected override void Write(Stream target) { /* PDF logic */ }
}`,
    output: "PdfExporter shares export orchestration and exposes an audit capability.",
    useCases: ["Abstract class for template methods with shared steps.", "Interface for dependency inversion and test doubles.", "Interfaces for cross-cutting capabilities such as `IDisposable`."],
    mistakes: ["Creating an abstract class with no shared implementation, which adds coupling for nothing.", "Trying to inherit from multiple classes.", "Assuming interfaces cannot have any implementation in modern C#."],
    followUps: ["When would you use a default interface method?", "Can an abstract class implement an interface without implementing its members?", "How does dependency injection push you toward interfaces?"],
    shortAnswer: "Use an abstract class when subclasses share state and implementation and form a true is-a family. Use an interface to define a capability implemented by unrelated types or to keep dependencies loose. Prefer interfaces for boundaries and abstract classes for shared partial implementations.",
    related: ['oop-pillars', 'solid-principles', 'di-lifetimes'],
    tags: ['oop', 'interfaces', 'design'],
    ta: {
      title: 'Abstract class vs interface — எதை எப்போ use பண்ணணும்?',
      summary: 'Abstract class shared state/implementation-க்கு, interface ஒரு capability contract-க்கு. C#-ல ஒரே ஒரு base class தான் முடியும்.',
      shortAnswer: 'Common code share பண்ணணும்னா abstract class, unrelated types ஒரே capability implement பண்ணணும்னா interface. Boundaries-க்கு interface தான் better.',
    },
  },
  {
    id: 'virtual-override-new',
    title: 'What is the difference between `virtual/override` and `new` in C#?',
    difficulty: 'Advanced',
    type: 'Debugging',
    category: 'csharp',
    topic: 'oop',
    summary: '`override` replaces a virtual method polymorphically; `new` hides it and is selected by the static type, which often surprises callers.',
    explanation: "A `virtual` method can be replaced by an `override` in a derived class. Calls through a base reference dispatch to the most-derived override at runtime.\n\nThe `new` keyword declares a member with the same name and hides the base member. Which method runs depends on the static type of the variable, not the runtime type. This is a common source of bugs in maintenance code.",
    why: "Virtual dispatch is how polymorphism works. Hiding exists for versioning scenarios where a derived type needs a member with a name that a base type later introduced, but it should be rare in application code.",
    internals: "Overrides occupy the same vtable slot as the base virtual method. Hidden members get a separate slot, and the compiler emits a `call` or `callvirt` based on the static type. With `new`, calling through the base type executes the base implementation even though the object is derived.",
    example: "A base `Report` has `Render()`. A derived `PdfReport` overrides it and the caller holds a `Report` reference, so the PDF version runs. If `PdfReport` used `new`, the base version would run instead.",
    code: `class Base { public virtual void Show() => Console.WriteLine("Base"); }
class Overrider : Base { public override void Show() => Console.WriteLine("Override"); }
class Hider : Base { public new void Show() => Console.WriteLine("Hidden"); }

Base a = new Overrider(); a.Show();  // Override
Base b = new Hider();    b.Show();  // Base
Hider c = new Hider();   c.Show();  // Hidden`,
    output: "Override\nBase\nHidden",
    useCases: ["`override` for genuine polymorphism and extensible base classes.", "`new` only for deliberate versioning or when a base member is unsuitable.", "Sealed overrides to stop further replacement."],
    mistakes: ["Using `new` when `override` was intended, breaking polymorphism silently.", "Forgetting that a method is not virtual by default in C#.", "Overriding `Equals` without matching `GetHashCode`."],
    followUps: ["What does `sealed override` do?", "Can you override a non-virtual method?", "How do abstract methods differ from virtual ones?"],
    shortAnswer: "`override` replaces a virtual member and participates in runtime polymorphism. `new` hides a base member and is chosen by the static type. Prefer `override`; `new` is a versioning tool that commonly causes confusing dispatch.",
    related: ['oop-pillars', 'abstract-class-vs-interface', 'equality-in-csharp'],
    tags: ['polymorphism', 'dispatch', 'debugging'],
  },
  {
    id: 'solid-principles',
    title: 'Walk through the SOLID principles with practical examples.',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'solid',
    summary: 'SOLID is five design guidelines that reduce coupling: single responsibility, open/closed, Liskov substitution, interface segregation and dependency inversion.',
    explanation: "**S** — Single Responsibility: a class should have one reason to change. A class that parses a file, validates it and writes to the database has three reasons.\n\n**O** — Open/Closed: add behaviour by adding code, not by editing stable code. Strategy implementations or new handlers are typical.\n\n**L** — Liskov Substitution: a subtype must be usable anywhere its base type is expected without breaking expectations. Throwing `NotSupportedException` from an inherited method is a smell.\n\n**I** — Interface Segregation: many small, focused interfaces beat one large one that forces implementers to stub methods.\n\n**D** — Dependency Inversion: high-level policy depends on abstractions, not concrete infrastructure.",
    why: "These principles target the real cost of software: change. When responsibilities are mixed or dependencies point at details, a small feature request ripples through the codebase.",
    internals: "SOLID is not enforced by the compiler. It is evaluated through dependency graphs, change impact and testability. In .NET, constructor injection and interfaces make DIP explicit; composition roots wire concrete types at startup.",
    example: "An order checkout that directly constructs `SqlOrderRepository` cannot be tested without a database. Depending on `IOrderRepository` flips the dependency and enables an in-memory fake.",
    code: `public interface IOrderRepository { Task SaveAsync(Order o); }
public interface IReceiptSender { Task SendAsync(Order o); }

public class CheckoutService
{
    private readonly IOrderRepository _repo;
    private readonly IReceiptSender _sender;

    public CheckoutService(IOrderRepository repo, IReceiptSender sender)
        => (_repo, _sender) = (repo, sender);

    public async Task CompleteAsync(Order order)
    {
        await _repo.SaveAsync(order);
        await _sender.SendAsync(order);
    }
}`,
    output: "Checkout depends on two narrow abstractions and is testable without infrastructure.",
    useCases: ["Splitting a god service into focused services.", "Introducing strategies for pricing or notification channels.", "Decoupling domain logic from EF Core, HTTP or file system details."],
    mistakes: ["Treating SOLID as a checklist and creating an interface for every class.", "Confusing SRP with \"one method per class\".", "Applying DIP inside domain models where a simple value object is clearer."],
    followUps: ["Which SOLID principle is most often violated in legacy code?", "How does SRP relate to cohesion?", "Give an example of a Liskov violation you have seen."],
    shortAnswer: "SOLID keeps code easy to change: one responsibility per class, extension over modification, safe substitutability, small interfaces, and dependencies on abstractions. Apply it where change is likely, not as ceremony everywhere.",
    related: ['oop-pillars', 'abstract-class-vs-interface', 'di-lifetimes'],
    tags: ['solid', 'design', 'architecture'],
  },
  {
    id: 'ienumerable-vs-icollection',
    title: 'IEnumerable vs ICollection vs IList: which should an API return?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'collections',
    summary: 'Expose the weakest interface callers need: `IEnumerable<T>` to iterate, `ICollection<T>` to mutate, `IList<T>` for indexed access.',
    explanation: "`IEnumerable<T>` supports forward iteration and enables LINQ. `ICollection<T>` adds `Count`, `Add`, `Remove` and `Contains`. `IList<T>` adds indexer access and insertion by position.\n\nReturning the narrowest interface communicates intent and keeps you free to change the implementation later. Accepting the widest interface you actually use makes callers flexible.",
    why: "APIs that return `List<T>` expose mutation and lock the implementation. A caller can add or remove items from a collection the service owns, which is rarely intended.",
    internals: "`IEnumerable<T>` is lazy when produced by iterators or LINQ. `ICollection<T>` and `IList<T>` are usually backed by materialised storage. `IReadOnlyList<T>` provides indexed reads without mutation. Arrays implement `IList<T>` but throw on `Add`, a classic trap.",
    example: "A repository returns `IReadOnlyList<Customer>` because the caller should read results but not mutate the internal list. A method that needs to add items accepts `ICollection<T>`.",
    code: `public IReadOnlyList<Customer> GetActive()
    => _customers.Where(c => c.IsActive).ToList();

// Caller can index and count, but cannot mutate
var active = repo.GetActive();
Console.WriteLine($"{active.Count} active");`,
    output: "The caller gets count and indexing with no mutation surface.",
    useCases: ["Repository return types.", "Public library APIs where implementation freedom matters.", "Method parameters that only enumerate."],
    mistakes: ["Returning `List<T>` from public APIs and letting callers mutate internal state.", "Returning a lazy `IEnumerable<T>` that depends on a disposed DbContext.", "Assuming `IReadOnlyList<T>` prevents mutation of the objects inside it."],
    followUps: ["What happens when you call `Add` on an array through `IList<T>`?", "When is deferred execution dangerous in an API return value?", "What is `IReadOnlyCollection<T>`?"],
    shortAnswer: "Return `IEnumerable<T>` for iteration only, `IReadOnlyList<T>` for indexed reads, and `ICollection<T>` or `IList<T>` only when mutation is part of the contract. Narrow interfaces preserve encapsulation and leave room to change the backing type.",
    related: ['list-capacity-performance', 'linq-deferred-execution', 'dictionary-internals'],
    tags: ['collections', 'api-design'],
  },
  {
    id: 'dictionary-internals',
    title: 'How does Dictionary<TKey, TValue> work internally?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'collections',
    summary: 'A dictionary is an array of buckets plus entries, using a hash code to find a bucket and equality checks to resolve collisions. Lookups average O(1).',
    explanation: "`Dictionary<TKey,TValue>` stores entries in an array and maintains a bucket array of indexes. On insert it computes `key.GetHashCode()`, maps it to a bucket, and stores the entry index. On lookup it jumps to the bucket and compares keys with `EqualityComparer<T>.Default` until it finds a match.\n\nWhen two keys share a bucket (a collision), entries are chained through the `next` field. If the load factor is exceeded, the dictionary resizes and rehashes every entry.",
    why: "Hash-based lookup gives average O(1) access, which is why dictionaries are the default choice for keyed data. Understanding collisions and hashing explains why mutable keys and poor hash codes cause real bugs.",
    internals: "Capacity grows in prime-ish increments. The default comparer uses `EqualityComparer<T>.Default`, which calls `IEquatable<T>.Equals` and `GetHashCode`. In modern .NET, strings use a randomised hash to reduce collision attacks. Dictionary enumeration order is not guaranteed. `ConcurrentDictionary` adds per-bucket locking for thread safety.",
    example: "Counting word frequencies: use the word as the key and the count as the value. Each lookup is constant time, so the whole pass is O(n).",
    code: `var counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
foreach (var word in words)
{
    counts.TryGetValue(word, out var current);
    counts[word] = current + 1;
}

Console.WriteLine(counts["LINQ"]); // case-insensitive lookup`,
    output: "Prints the frequency of \"LINQ\" regardless of casing.",
    useCases: ["Frequency counting and grouping.", "Caches keyed by an identifier.", "Adjacency lists in graph algorithms."],
    mistakes: ["Using a mutable object as a key, then changing its hash-relevant fields.", "Overriding `Equals` without `GetHashCode`, causing lookups to miss.", "Assuming enumeration order is insertion order."],
    followUps: ["What happens if two keys have the same hash code?", "Why is `ConcurrentDictionary` not simply a lock around `Dictionary`?", "How would you make a dictionary thread-safe for reads only?"],
    shortAnswer: "A dictionary hashes the key to pick a bucket, then compares keys for equality within that bucket. With a good hash and a sensible load factor, lookup, insert and delete are O(1) on average. Bad or mutable hash codes degrade this and can break lookups entirely.",
    related: ['equality-in-csharp', 'ienumerable-vs-icollection', 'list-capacity-performance'],
    tags: ['collections', 'hashing', 'performance'],
  },
  {
    id: 'list-capacity-performance',
    title: 'Why does List<T> capacity matter for performance?',
    difficulty: 'Intermediate',
    type: 'Performance',
    category: 'csharp',
    topic: 'collections',
    summary: 'A List stores items in a backing array. When it fills, it allocates a larger array and copies everything, so pre-sizing avoids repeated copies.',
    explanation: "`List<T>` wraps a `T[]`. `Count` is the number of used slots and `Capacity` is the array length. Adding beyond capacity doubles the array, copies all existing elements and abandons the old array.\n\nGrowing from zero to n by doubling costs O(n) copies in total, which is acceptable but allocates log n arrays and can pressure the large object heap for big lists. If you know the size, pass it to the constructor.",
    why: "Pre-sizing is a cheap, measurable optimisation in hot paths and batch jobs. It also avoids transient memory spikes when materialising large query results.",
    internals: "The default capacity is 0; the first add allocates 4 slots (implementation detail), then 8, 16 and so on. `TrimExcess` releases unused capacity. `RemoveAt` shifts subsequent elements, so removing from the front is O(n). `List<T>` is not thread-safe.",
    example: "Reading 100,000 rows into a list: constructing it with the known count avoids about 17 array allocations and copies.",
    code: `var list = new List<int>(capacity: 100_000);
for (int i = 0; i < 100_000; i++)
    list.Add(i);

Console.WriteLine($"{list.Count} items, capacity {list.Capacity}");`,
    output: "100000 items, capacity 100000",
    useCases: ["Batch imports and ETL jobs.", "Materialising query results with a known count.", "Building lookup tables in hot loops."],
    mistakes: ["Micro-optimising small lists where clarity matters more.", "Using `Insert(0, x)` in a loop, which is O(n²).", "Assuming `Capacity` equals `Count`."],
    followUps: ["What is the difference between `Capacity` and `Count`?", "When would you use a `LinkedList<T>` instead?", "How does `RemoveAt(0)` perform?"],
    shortAnswer: "List<T> is a growable array. When capacity is exceeded it allocates a bigger array and copies existing items. Pre-size with the expected count to avoid repeated allocations, and avoid front insertions, which shift every element.",
    related: ['ienumerable-vs-icollection', 'dictionary-internals', 'string-vs-stringbuilder'],
    tags: ['collections', 'performance', 'allocations'],
  },
  {
    id: 'generic-constraints',
    title: 'What are generic constraints in C# and when do you need them?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'generics',
    summary: 'Constraints tell the compiler what a type parameter supports, enabling member access, `new()` creation and value-type specialisation.',
    explanation: "Without constraints, a type parameter is treated as `object`. Constraints such as `where T : class`, `struct`, `new()`, a base class or an interface let the compiler allow specific operations and reject invalid instantiations at compile time.\n\nExamples: `where T : IComparable<T>` allows comparison; `where T : new()` allows `new T()`; `where T : unmanaged` enables pointer-friendly code.",
    why: "Generics provide type safety without boxing or casts. Constraints are the contract that makes generic algorithms expressible while keeping compile-time checking.",
    internals: "For reference types, the JIT shares one instantiation of the generic code. For value types, it generates specialised code per type, avoiding boxing and enabling inlineable comparisons. Constraints are encoded in metadata and validated when the generic type is instantiated.",
    example: "A `Max<T>` helper needs `IComparable<T>`. A repository factory needs `new()` to construct entities. A cache key type might need `notnull`.",
    code: `public static T Max<T>(T a, T b) where T : IComparable<T>
    => a.CompareTo(b) >= 0 ? a : b;

public static T Create<T>() where T : new() => new T();

Console.WriteLine(Max(3, 7));
Console.WriteLine(Max("apple", "pear"));`,
    output: "7\npear",
    useCases: ["Generic algorithms that compare or sort values.", "Factory methods that instantiate a type parameter.", "Library APIs that restrict type arguments to supported shapes."],
    mistakes: ["Adding constraints the implementation does not need, reducing reuse.", "Using `new()` on a type with no public parameterless constructor.", "Confusing `where T : struct` with \"any value type including nullable\"."],
    followUps: ["What is the difference between `class?` and `class` constraints?", "How do `unmanaged` and `notnull` constraints work?", "Why does the JIT specialise generic code for structs?"],
    shortAnswer: "Constraints declare what a generic type parameter must support, letting the compiler allow operations like comparison, construction or interface calls. Use the fewest constraints needed so the API stays reusable and type-safe.",
    related: ['struct-vs-class', 'ienumerable-vs-icollection', 'delegates-vs-events'],
    tags: ['generics', 'type-system'],
  },
  {
    id: 'delegates-vs-events',
    title: 'What is the difference between a delegate and an event in C#?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'delegates',
    summary: 'A delegate is a type-safe function reference; an event is a delegate field with restricted access that only the declaring type can raise.',
    explanation: "A delegate defines a method signature and holds references to methods. You can assign, combine and invoke it. An event wraps a delegate and exposes only `+=` and `-=` to outside code, so subscribers cannot invoke or overwrite the invocation list.\n\nThis encapsulation prevents a subscriber from clearing other subscribers or firing the event itself.",
    why: "Events model the observer pattern with a safe public surface. Without the event keyword, any caller could assign `publisher.Handler = null` and silently remove every other subscriber.",
    internals: "Delegates are immutable multicast objects: `+=` creates a new delegate with an updated invocation list. Event accessors are generated as `add` and `remove` methods. Invoking a null event throws, so the usual pattern is `Handler?.Invoke(this, args)`. Events are a common source of memory leaks when subscribers never unsubscribe.",
    example: "A UI button exposes `Click` as an event. The button raises it; consumers subscribe. Consumers cannot raise the click themselves.",
    code: `public class OrderService
{
    public event EventHandler<Order>? OrderPlaced;

    public void Place(Order order)
    {
        // ... persist
        OrderPlaced?.Invoke(this, order);
    }
}

var service = new OrderService();
service.OrderPlaced += (_, order) => Console.WriteLine($"Email for {order.Id}");
service.Place(new Order { Id = 42 });`,
    output: "Email for 42",
    useCases: ["Domain events inside a process.", "UI and framework callbacks.", "Decoupling publishers from subscribers."],
    mistakes: ["Forgetting to unsubscribe, keeping subscribers alive.", "Invoking an event without a null check.", "Using a public delegate field instead of an event."],
    followUps: ["Why are events a common memory leak?", "What is the difference between `Action` and `EventHandler<T>`?", "How do you safely raise an event from multiple threads?"],
    shortAnswer: "A delegate is a callable reference to a method. An event is a delegate-backed publisher/subscriber mechanism where only the owning class can raise it and consumers can only add or remove handlers. Use events for notifications and delegates for passing behaviour.",
    related: ['func-action-expression', 'oop-pillars', 'di-lifetimes'],
    tags: ['delegates', 'events', 'observer'],
  },
  {
    id: 'func-action-expression',
    title: 'When do you use Func, Action and Expression<Func<T>>?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'delegates',
    summary: '`Func` returns a value, `Action` returns void, and `Expression<Func<T>>` captures code as a data tree that a provider can translate.',
    explanation: "`Func<T>` and `Action<T>` are built-in delegate types for lambdas. `Func` has a return value; `Action` does not. `Predicate<T>` is a specialised `Func<T,bool>` used by older APIs.\n\n`Expression<Func<T>>` represents the lambda as an expression tree rather than compiled code. LINQ providers such as EF Core inspect that tree and translate it to SQL.",
    why: "Delegates let you pass behaviour as a value. Expression trees let a library understand the behaviour, which is essential for translating C# queries into another language.",
    internals: "A lambda assigned to a delegate compiles to a method plus a delegate object. Assigned to an `Expression`, the compiler emits a tree of `Expression` nodes. EF Core walks the tree to build SQL; if it encounters an unsupported method, it throws or falls back to client evaluation depending on configuration.",
    example: "`list.Where(x => x.Price > 100)` uses `Func` and runs in memory. `db.Products.Where(p => p.Price > 100)` uses an expression tree and runs in the database.",
    code: `Func<int, int> square = x => x * x;
Action<string> log = msg => Console.WriteLine(msg);
Expression<Func<Product, bool>> filter = p => p.Price > 100;

log($"Square: {square(5)}");

var compiled = filter.Compile();
Console.WriteLine(compiled(new Product { Price = 150 }));`,
    output: "Square: 25\nTrue",
    useCases: ["Passing callbacks and strategies.", "Building reusable query filters with expression trees.", "Validation rules consumed by ORMs or validators."],
    mistakes: ["Using an expression tree where a delegate is enough, adding overhead.", "Expecting custom methods inside an expression to translate to SQL.", "Compiling the same expression repeatedly in a hot path."],
    followUps: ["Why can't EF Core translate every C# method?", "What is the cost of calling `.Compile()`?", "How would you build a dynamic filter with expression trees?"],
    shortAnswer: "`Func` is a delegate that returns a value, `Action` is one that returns nothing, and `Expression<Func<T>>` is a data structure describing the lambda. Use delegates for in-memory behaviour and expression trees when a provider such as EF Core must translate the code.",
    related: ['delegates-vs-events', 'linq-deferred-execution', 'ienumerable-vs-iqueryable'],
    tags: ['delegates', 'expressions', 'linq'],
  },
  {
    id: 'linq-deferred-execution',
    title: 'Explain deferred execution in LINQ and the bugs it causes.',
    difficulty: 'Intermediate',
    type: 'Debugging',
    category: 'csharp',
    topic: 'linq',
    summary: 'LINQ queries are descriptions, not results. They execute when enumerated, so the data source and captured variables are read at that moment.',
    explanation: "Operators such as `Where`, `Select`, `OrderBy` and `Take` return a sequence that executes when iterated. Terminal operations such as `ToList`, `Count`, `First` and `foreach` trigger execution.\n\nThis enables composition and streaming, but it also means a query can run multiple times, see changed data, or throw after its source is disposed.",
    why: "Deferred execution lets you build queries incrementally and lets providers translate the whole pipeline. It is the foundation of EF Core's query composition.",
    internals: "Iterator methods use a compiler-generated state machine. Each enumeration creates a new enumerator (for most operators) and re-runs the pipeline. Captured variables are read when the lambda runs, not when it is created. `ToList` snapshots results; `AsEnumerable` only changes the static type.",
    example: "A query defined inside a `using` block but enumerated after the `DbContext` is disposed throws `ObjectDisposedException`. Materialise it before leaving the scope.",
    code: `var numbers = new List<int> { 1, 2, 3 };
var query = numbers.Where(n => n > 1); // not executed yet

numbers.Add(4);
Console.WriteLine(string.Join(",", query)); // 2,3,4

var snapshot = query.ToList(); // executes now`,
    output: "2,3,4",
    useCases: ["Composing filters conditionally before executing.", "Streaming large sequences without materialising.", "Building EF Core queries in layers."],
    mistakes: ["Enumerating the same expensive query multiple times.", "Returning a lazy query that depends on a disposed context.", "Modifying a collection while iterating a deferred query over it."],
    followUps: ["Which LINQ operators are not deferred?", "How does `AsEnumerable()` differ from `ToList()`?", "How can deferred execution cause multiple database round trips?"],
    shortAnswer: "LINQ queries execute when enumerated, not when declared. That enables composition but can cause repeated execution, stale or changed data, and disposed-context errors. Materialise with `ToList` when you need a stable snapshot.",
    related: ['ienumerable-vs-iqueryable', 'func-action-expression', 'ef-core-n-plus-one'],
    tags: ['linq', 'deferred-execution', 'debugging'],
    ta: {
      title: 'LINQ deferred execution-னா என்ன, எந்த bugs வரும்?',
      summary: 'LINQ query ஒரு description, result இல்ல. Enumerate பண்ணும்போது தான் execute ஆகும்.',
      shortAnswer: 'Query-ஐ enumerate பண்ணாத வரை run ஆகாது. அதனால தேவைப்பட்டா ToList() போட்டு snapshot எடுங்க, இல்லைனா disposed context அல்லது multiple execution bugs வரும்.',
    },
  },
  {
    id: 'ienumerable-vs-iqueryable',
    title: 'IEnumerable vs IQueryable: what actually changes?',
    difficulty: 'Advanced',
    type: 'Performance',
    category: 'csharp',
    topic: 'linq',
    summary: '`IEnumerable` runs LINQ in memory; `IQueryable` carries an expression tree that a provider translates, usually into SQL.',
    explanation: "`IEnumerable<T>` composes delegates and executes them in the client process. `IQueryable<T>` composes expression trees plus a provider and executes them wherever the provider points, such as a database.\n\nCalling `AsEnumerable()` switches to client evaluation from that point on. This is useful for methods SQL cannot translate, but it can pull an entire table into memory if used too early.",
    why: "Server-side evaluation reduces data transfer and lets the database use indexes. Client-side evaluation is sometimes necessary but must be a deliberate choice.",
    internals: "`IQueryable` implements `IEnumerable`, and its `Expression` property describes the query. Each LINQ operator builds a new expression tree. The provider translates the final tree. EF Core throws for untranslatable expressions in the final query rather than silently evaluating on the client, since version 3.0.",
    example: "Filtering 10 million orders in SQL returns 20 rows. Filtering after `AsEnumerable()` transfers 10 million rows and then filters in memory.",
    code: `// Server-side: WHERE and TOP run in SQL
var recent = await db.Orders
    .Where(o => o.CreatedAt > cutoff)
    .OrderByDescending(o => o.CreatedAt)
    .Take(20)
    .ToListAsync();

// Client-side from this point: entire table is fetched
var broken = db.Orders
    .AsEnumerable()
    .Where(o => o.CreatedAt > cutoff)
    .Take(20)
    .ToList();`,
    output: "The first query is efficient; the second transfers the whole Orders table.",
    useCases: ["Keeping filters and paging on the database.", "Switching to client evaluation for custom logic on a small, already-filtered set.", "Building provider-agnostic repository queries."],
    mistakes: ["Calling `AsEnumerable` before filtering.", "Assuming a custom C# method can be translated to SQL.", "Returning `IQueryable` from a repository and letting callers compose unbounded queries."],
    followUps: ["Why does EF Core throw instead of silently evaluating on the client?", "What is the risk of exposing `IQueryable` from a repository?", "How can you inspect the generated SQL?"],
    shortAnswer: "`IEnumerable` executes LINQ in memory; `IQueryable` holds an expression tree that a provider translates, typically to SQL. Filter and page before switching to client evaluation, or you will transfer far more data than needed.",
    related: ['linq-deferred-execution', 'ef-core-n-plus-one', 'func-action-expression'],
    tags: ['linq', 'ef-core', 'performance'],
  },
  {
    id: 'async-await-internals',
    title: 'How does async/await work internally in C#?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'async',
    summary: 'The compiler turns an async method into a state machine that awaits incomplete tasks without blocking a thread, then resumes via a continuation.',
    explanation: "When you mark a method `async`, the compiler generates a state machine struct. It runs synchronously until it hits an `await` on an incomplete task, saves its state, and returns to the caller. When the task completes, a continuation resumes the method at the saved point.\n\n`await` does not create a thread. It registers a continuation, so a thread is free to serve other work while I/O is in flight. CPU-bound work still needs a thread or `Task.Run`.",
    why: "Synchronous I/O blocks a thread for the entire wait. On a web server, enough blocked threads exhaust the thread pool and throughput collapses. Async I/O scales far better because threads are only used while there is work.",
    internals: "The state machine implements `IAsyncStateMachine` and uses `AsyncTaskMethodBuilder` to create the returned `Task`. `SynchronizationContext` or `TaskScheduler` determines where continuations run. Exceptions are captured into the task. `ValueTask` avoids allocation when a result is often available synchronously.",
    example: "An ASP.NET Core action awaiting a database query releases its thread while the query runs, allowing the server to handle many more concurrent requests.",
    code: `public async Task<Order?> GetOrderAsync(int id)
{
    var order = await _db.Orders
        .FirstOrDefaultAsync(o => o.Id == id);
    return order;
}

// Roughly what the compiler generates:
// 1. Start state machine
// 2. Await incomplete task -> return to caller
// 3. Continuation resumes after completion`,
    output: "The thread is released during the database wait and the method resumes when data arrives.",
    useCases: ["I/O-bound operations: HTTP, database, files.", "ASP.NET Core request handling.", "UI applications that must stay responsive."],
    mistakes: ["Using `async void` outside event handlers, losing exceptions.", "Blocking with `.Result` or `.Wait()` on async code.", "Wrapping CPU-bound work in async without `Task.Run`."],
    followUps: ["What does `ConfigureAwait(false)` actually change?", "Why is `async void` dangerous?", "When is `ValueTask` appropriate?"],
    shortAnswer: "Async/await is compiler-generated state machinery around tasks. Awaiting an incomplete task returns control to the caller without blocking a thread, and a continuation resumes when the task completes. It is for I/O-bound work, not a way to make CPU work faster.",
    related: ['task-vs-thread', 'async-deadlock-configureawait', 'ef-core-n-plus-one'],
    tags: ['async', 'tasks', 'state-machine'],
    ta: {
      title: 'C#-ல async/await உள்ளுக்குள் எப்படி வேலை செய்யுது?',
      summary: 'Compiler ஒரு state machine create பண்ணும். Await-ல task முடியலைனா method caller-க்கு return ஆகும், thread block ஆகாது; task முடிஞ்சதும் continuation resume ஆகும்.',
      shortAnswer: 'await thread create பண்ணாது, continuation register பண்ணும். I/O wait-ல thread free ஆகும். CPU-bound work-க்கு Task.Run தேவை. `.Result` block பண்ணாம async-ஐ கடைசி வரை async-ஆ வையுங்க.',
    },
  },
  {
    id: 'task-vs-thread',
    title: 'Task vs Thread: what is the difference and which should you use?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'async',
    summary: 'A thread is an OS execution unit; a Task is a promise of future completion that may use a thread, an I/O completion port, or no thread at all.',
    explanation: "A `Thread` maps to an operating-system thread with its own stack. Creating one is expensive and you manage its lifetime directly.\n\nA `Task` represents an asynchronous operation. It can wrap CPU work scheduled on the thread pool, or I/O that completes via the OS without occupying a thread. Tasks compose: `WhenAll`, `WhenAny`, continuations and cancellation.",
    why: "Tasks raise the level of abstraction from threads to work. The runtime can schedule them efficiently, and async I/O avoids blocking threads entirely, which is essential for server scalability.",
    internals: "`Task` is a state machine with a status and continuations. CPU-bound tasks run on the thread pool via `TaskScheduler`. I/O tasks are completed by the runtime when the OS signals completion. `Task.Run` is for CPU-bound work; do not use it to fake async over synchronous I/O. `ValueTask` reduces allocations for hot paths.",
    example: "Downloading 100 URLs with `await Task.WhenAll` uses a handful of threads. Spawning 100 threads blocks 100 threads and wastes memory.",
    code: `// I/O-bound: no thread is blocked while waiting
var tasks = urls.Select(u => httpClient.GetStringAsync(u));
var pages = await Task.WhenAll(tasks);

// CPU-bound: explicitly offload to the thread pool
var results = await Task.Run(() => ComputeHashes(files));`,
    output: "Both complete asynchronously; only the CPU-bound work occupies pool threads.",
    useCases: ["Parallel I/O with `Task.WhenAll`.", "Background CPU work with cancellation.", "Composing dependent asynchronous operations."],
    mistakes: ["Using `Thread.Sleep` instead of `await Task.Delay`.", "Creating a new `Thread` for short work instead of using the pool.", "Assuming `Task.Run` makes I/O asynchronous."],
    followUps: ["What is the thread pool and why does it matter?", "How does cancellation work with `CancellationToken`?", "What does `Task.WhenAll` do when one task fails?"],
    shortAnswer: "A thread is an OS resource; a Task is a composable promise of completion. Use `Task` and async/await for I/O and parallel work, and reserve raw threads for long-running dedicated loops. Tasks scale far better because I/O does not need a thread.",
    related: ['async-await-internals', 'async-deadlock-configureawait', 'concurrency-races'],
    tags: ['async', 'threads', 'concurrency'],
  },
  {
    id: 'async-deadlock-configureawait',
    title: 'Why does `.Result` deadlock in some apps, and what does ConfigureAwait(false) do?',
    difficulty: 'Expert',
    type: 'Debugging',
    category: 'csharp',
    topic: 'async',
    summary: 'Blocking on a task while a single-threaded synchronization context must run its continuation causes a deadlock. `ConfigureAwait(false)` avoids capturing that context.',
    explanation: "In a UI app or legacy ASP.NET, a synchronization context allows only one thread to run continuations. If that thread blocks on `.Result`, the continuation of the awaited method cannot run, so the task never completes and the thread waits forever.\n\n`ConfigureAwait(false)` tells the runtime not to capture the current context for the continuation, so it can resume on any thread pool thread. Library code should use it; app-level code usually should not.",
    why: "Understanding the context explains a whole class of hangs that only appear under load or in specific hosts. The real fix is to be async all the way, not to sprinkle `ConfigureAwait`.",
    internals: "`await` captures `SynchronizationContext.Current` (or the current `TaskScheduler`) unless configured otherwise. The continuation is posted back to it. ASP.NET Core has no synchronization context, so the classic deadlock does not occur there, but blocking still wastes threads and can exhaust the pool.",
    example: "A WinForms event handler calls `GetDataAsync().Result`. The UI thread blocks, the continuation is queued to the UI thread, and the app freezes.",
    code: `// Deadlock in a UI app or legacy ASP.NET
public string Get()
{
    return GetDataAsync().Result; // blocks the context thread
}

// Fix: async all the way
public async Task<string> GetAsync()
{
    return await GetDataAsync();
}

// Library code: do not force a context capture
await httpClient.GetStringAsync(url).ConfigureAwait(false);`,
    output: "The async version returns normally; the blocking version can hang indefinitely.",
    useCases: ["Diagnosing UI freezes and request hangs.", "Writing reusable libraries that must not depend on a host context.", "Migrating synchronous code to async safely."],
    mistakes: ["Using `.Result` or `.Wait()` as a quick fix.", "Adding `ConfigureAwait(false)` everywhere in ASP.NET Core and expecting a benefit.", "Mixing blocking and async code in the same call chain."],
    followUps: ["Does ASP.NET Core have a synchronization context?", "Why is `Task.Run(...).Result` still a bad idea in a UI app?", "What is `AsyncLocal` and how does it interact with context?"],
    shortAnswer: "Blocking on an async task can deadlock when a single-threaded synchronization context must run the continuation. `ConfigureAwait(false)` stops capturing that context. The durable fix is async all the way and never blocking with `.Result` or `.Wait()`.",
    related: ['async-await-internals', 'task-vs-thread', 'middleware-pipeline'],
    tags: ['async', 'deadlock', 'configureawait'],
  },
  {
    id: 'gc-generations',
    title: 'How does the .NET garbage collector use generations?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'gc',
    summary: 'The GC is generational: short-lived objects die in gen 0, survivors are promoted, and large objects go to the LOH. This exploits the fact that most objects die young.',
    explanation: "New objects are allocated in gen 0. When it fills, a gen 0 collection reclaims unreachable objects and promotes survivors to gen 1. Gen 1 collections are less frequent, and gen 2 collections are full collections that can be expensive.\n\nObjects at least 85,000 bytes go to the Large Object Heap, which is collected with gen 2 and is not compacted by default.",
    why: "Collecting the whole heap every time would be slow. Generational collection focuses work on the nursery where most garbage is, keeping pauses short and throughput high.",
    internals: "The GC is tracing and compacting for the small object heap. It suspends managed threads at safe points, marks reachable objects, sweeps and compacts. Background GC handles gen 2 concurrently on server workloads. Server GC uses one heap and thread per core. `GC.Collect()` forces a full blocking collection and should be avoided in normal code.",
    example: "A web request allocates many short-lived DTOs and strings; they die in gen 0. A static cache of large byte arrays lives in gen 2 and survives for the process lifetime.",
    code: `Console.WriteLine(GC.GetGeneration(new object())); // 0

var big = new byte[100_000];
Console.WriteLine(GC.GetGeneration(big)); // 2 (LOH)

var info = GC.GetGCMemoryInfo();
Console.WriteLine($"Heap: {info.HeapSizeBytes / 1024 / 1024} MB");`,
    output: "0\n2\nHeap: <current size> MB",
    useCases: ["Diagnosing memory growth with allocation profilers.", "Reducing LOH churn from large arrays or buffers.", "Tuning server GC for high-throughput services."],
    mistakes: ["Calling `GC.Collect()` to \"fix\" memory usage.", "Assuming `Dispose` frees managed memory immediately.", "Ignoring LOH allocations in hot paths."],
    followUps: ["What is the difference between workstation and server GC?", "Why is the LOH not compacted by default?", "What is a finalizer queue and why is it slow?"],
    shortAnswer: "The GC allocates new objects in gen 0 and promotes survivors to gen 1 and gen 2. Most garbage is collected cheaply in gen 0. Large objects go to the LOH and are collected with gen 2. Avoid forcing collections and reduce allocations in hot paths.",
    related: ['dispose-finalizer', 'list-capacity-performance', 'string-vs-stringbuilder'],
    tags: ['gc', 'memory', 'performance'],
  },
  {
    id: 'dispose-finalizer',
    title: 'IDisposable, finalizers and the dispose pattern: what is the difference?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'memory',
    summary: '`Dispose` releases resources deterministically; a finalizer is a non-deterministic GC safety net. Implement both only when you own unmanaged resources.',
    explanation: "`IDisposable.Dispose()` is called explicitly or by `using`, releasing handles, connections and streams immediately. A finalizer runs later, on the finalizer thread, before the GC reclaims the object.\n\nA finalizer delays collection because the object must survive an extra collection cycle. It also runs in an unpredictable order, so it should never touch other managed objects.",
    why: "The GC manages memory but knows nothing about file handles, sockets or database connections. Deterministic cleanup prevents resource exhaustion under load.",
    internals: "Objects with finalizers are placed on the finalization queue. When unreachable, they are moved to the f-reachable queue, finalized, and only then collected. `GC.SuppressFinalize(this)` removes the object from the queue after a successful `Dispose`. `SafeHandle` is the preferred wrapper for native handles.",
    example: "A `SqlConnection` holds a network connection. Waiting for the GC to finalize it can exhaust the connection pool; `using` closes it immediately.",
    code: `public sealed class TempFile : IDisposable
{
    private readonly FileStream _stream;
    public TempFile(string path) => _stream = File.Create(path);

    public void Dispose()
    {
        _stream.Dispose();
        File.Delete(_stream.Name);
        GC.SuppressFinalize(this);
    }
}

using var file = new TempFile("temp.log");`,
    output: "The stream is closed and the file deleted at the end of the using scope.",
    useCases: ["Database connections, streams and HTTP responses.", "Native handles wrapped in `SafeHandle`.", "Test fixtures that must clean up files or servers."],
    mistakes: ["Implementing a finalizer on a class with no unmanaged resources.", "Forgetting `GC.SuppressFinalize` in `Dispose`.", "Disposing an object while another thread is still using it."],
    followUps: ["Why does a finalizer make an object survive an extra GC?", "What does `IAsyncDisposable` add?", "How does `SafeHandle` simplify finalization?"],
    shortAnswer: "`Dispose` releases resources immediately and is called by `using`. A finalizer is a last-resort cleanup that runs non-deterministically and costs an extra GC cycle. Implement the full pattern only for unmanaged resources, and prefer `SafeHandle`.",
    related: ['gc-generations', 'di-lifetimes', 'async-await-internals'],
    tags: ['idisposable', 'memory', 'resources'],
  },
  {
    id: 'di-lifetimes',
    title: 'Explain DI lifetimes in ASP.NET Core and the captive dependency bug.',
    difficulty: 'Intermediate',
    type: 'Scenario',
    category: 'csharp',
    topic: 'di',
    summary: 'Singleton lives for the app, scoped for one request, transient per resolution. Injecting a scoped service into a singleton captures it for the app lifetime.',
    explanation: "**Singleton** is created once and shared for the process lifetime. **Scoped** is created once per request scope. **Transient** is created every time it is resolved.\n\nA captive dependency happens when a longer-lived service holds a shorter-lived one: a singleton depending on a scoped `DbContext` keeps that context alive forever, causing stale data and thread-safety failures. ASP.NET Core's development-time validation catches many of these at startup.",
    why: "Lifetimes control how state is shared and how resources are released. Choosing wrongly produces subtle concurrency bugs, memory leaks or a new connection per injection.",
    internals: "The built-in container creates a scope per HTTP request and disposes scoped services at the end. Singletons are resolved from the root provider. Scoped services cannot be resolved from the root provider in validation mode. `IServiceScopeFactory` creates explicit scopes for background work.",
    example: "`DbContext` must be scoped: it is not thread-safe and tracks entities per unit of work. A configuration reader can be singleton. A lightweight stateless helper can be transient.",
    code: `builder.Services.AddSingleton<IClock, SystemClock>();
builder.Services.AddScoped<IOrderRepository, OrderRepository>();
builder.Services.AddTransient<IOrderValidator, OrderValidator>();

// Background work must create its own scope
using var scope = scopeFactory.CreateScope();
var repo = scope.ServiceProvider.GetRequiredService<IOrderRepository>();`,
    output: "Each request gets its own repository and DbContext; the clock is shared.",
    useCases: ["Scoped `DbContext` and request-bound services.", "Singleton caches and configuration.", "Transient validators and mappers."],
    mistakes: ["Injecting `DbContext` into a singleton.", "Capturing a scoped service in a background task without a scope.", "Using transient for a service that holds a connection pool."],
    followUps: ["How does `AddDbContext` register the context?", "What happens when you resolve a scoped service from the root provider?", "How do you use scoped services in a hosted background service?"],
    shortAnswer: "Singleton is one instance for the app, scoped is one per request, transient is one per resolution. Match the lifetime to the state and resources involved. Never let a singleton capture a scoped service; create a scope for background work.",
    related: ['dispose-finalizer', 'middleware-pipeline', 'solid-principles'],
    tags: ['di', 'lifetimes', 'aspnet-core'],
    ta: {
      title: 'ASP.NET Core DI lifetimes மற்றும் captive dependency bug',
      summary: 'Singleton app முழுவதும், scoped ஒரு request-க்கு, transient ஒவ்வொரு resolution-க்கும். Singleton-ல scoped-ஐ inject பண்ணா அது forever capture ஆகும்.',
      shortAnswer: 'DbContext-ஐ எப்பவும் scoped-ஆ வையுங்க. Background work-க்கு தனி scope create பண்ணுங்க. Singleton-ல scoped service வைக்காதீங்க.',
    },
  },
  {
    id: 'middleware-pipeline',
    title: 'How does the ASP.NET Core middleware pipeline work?',
    difficulty: 'Intermediate',
    type: 'Architecture',
    category: 'csharp',
    topic: 'middleware',
    summary: 'Middleware form a chain around the request. Each component can act before and after calling `next`, or short-circuit the pipeline entirely.',
    explanation: "Each middleware is a delegate that receives an `HttpContext` and a `RequestDelegate next`. It can run logic before `await next()`, after it returns, or skip calling `next` to short-circuit (for example, an auth failure or cached response).\n\nOrder matters. Exception handling must be outermost, then HTTPS redirection, static files, routing, authentication, authorization, and finally endpoints.",
    why: "The pipeline gives a single, explicit place for cross-cutting concerns such as logging, error handling, authentication and compression, without polluting every endpoint.",
    internals: "`Use` composes delegates into a nested chain built once at startup. `UseWhen` branches on a predicate. `Map` branches on a path. Terminal middleware such as `UseEndpoints` does not call next. `IMiddleware` supports constructor injection with a factory; convention-based middleware is constructed once and must be thread-safe.",
    example: "A correlation-ID middleware reads or creates a header, adds it to the response and log scope, then calls next so downstream code sees it.",
    code: `app.UseExceptionHandler("/error");
app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();

app.Use(async (context, next) =>
{
    var id = context.Request.Headers["X-Correlation-Id"].FirstOrDefault()
             ?? Guid.NewGuid().ToString();
    context.Response.Headers["X-Correlation-Id"] = id;
    using (logger.BeginScope(new { CorrelationId = id }))
        await next(context);
});

app.MapControllers();`,
    output: "Every response carries a correlation ID and logs include it.",
    useCases: ["Centralised exception handling and problem details.", "Request logging and correlation IDs.", "Authentication, CORS and rate limiting."],
    mistakes: ["Registering authentication after authorization.", "Forgetting to call `next`, which silently short-circuits every request.", "Capturing scoped services in middleware constructed once."],
    followUps: ["What is the difference between `Use` and `Run`?", "Why must terminal middleware be last?", "How do you inject a scoped service into convention-based middleware?"],
    shortAnswer: "Middleware are composed into a nested request chain. Each can run before and after the next component or short-circuit. Register them in the right order: exception handling first, then security and routing, with endpoints last.",
    related: ['di-lifetimes', 'aspnet-core-request-lifecycle', 'rest-idempotency'],
    tags: ['aspnet-core', 'middleware', 'pipeline'],
  },
  {
    id: 'aspnet-core-request-lifecycle',
    title: 'Walk through the lifecycle of an ASP.NET Core request.',
    difficulty: 'Advanced',
    type: 'Architecture',
    category: 'csharp',
    topic: 'aspnet-core',
    summary: 'Kestrel accepts the connection, the host builds an `HttpContext`, middleware run in order, routing selects an endpoint, model binding and filters run, then the response flows back.',
    explanation: "Kestrel parses the HTTP request and creates an `HttpContext` with features for the connection, request and response. The middleware pipeline runs in registration order.\n\nRouting matches a route pattern and sets the endpoint. Endpoint middleware executes filters: authorization, resource filters, model binding, action filters, the action itself, result filters, and finally the response is written. Exception and logging middleware unwind around all of it.",
    why: "Knowing the order explains why authentication runs before authorization, why model validation happens before your action, and where a filter can short-circuit work.",
    internals: "`HttpContext` is pooled and reset between requests. Features implement server capabilities. `EndpointRoutingMiddleware` matches and caches route endpoints. Filters run through `IFilterFactory` and support DI. `IHttpContextAccessor` uses `AsyncLocal` to expose the current context outside MVC.",
    example: "A validation filter rejects invalid input before the action executes, and a result filter adds a response header to every API result.",
    code: `// Conceptual order
Kestrel -> ExceptionHandler -> HttpsRedirect -> StaticFiles
 -> Routing -> CORS -> Authentication -> Authorization
 -> Endpoint (filters -> model binding -> action -> result)
 -> Response -> Logging -> Client`,
    output: "The request reaches the action only after security and routing have succeeded.",
    useCases: ["Placing cross-cutting logic at the correct layer.", "Debugging why a 401 happens before model validation.", "Writing filters that short-circuit expensive work."],
    mistakes: ["Assuming `UseAuthorization` runs before routing.", "Reading the response body after it has started.", "Using `IHttpContextAccessor` in background threads without a context."],
    followUps: ["Where does CORS belong in the pipeline?", "What is the difference between endpoint routing and `UseMvc`?", "How do action filters differ from middleware?"],
    shortAnswer: "Kestrel creates the context, middleware run in order, routing selects an endpoint, filters and model binding prepare the action, and the response unwinds back through the pipeline. Security middleware must run before endpoints, and exception handling must wrap everything.",
    related: ['middleware-pipeline', 'di-lifetimes', 'http-status-codes'],
    tags: ['aspnet-core', 'lifecycle', 'filters'],
  },
  {
    id: 'ef-core-n-plus-one',
    title: 'What is the N+1 query problem in EF Core and how do you fix it?',
    difficulty: 'Advanced',
    type: 'Performance',
    category: 'csharp',
    topic: 'ef-core',
    summary: 'Loading a list and then lazily loading a navigation for each row produces one query plus N more. Eager loading or projection collapses it into one or two queries.',
    explanation: "If you fetch 100 orders and then access `order.Customer` for each one with lazy loading enabled, EF Core issues 100 additional queries. The database round trips dominate the cost, even if each query is fast.\n\nThe fix is to load what you need up front: `Include`/`ThenInclude` for entities, or `Select` into a DTO with only the required columns. Split queries can help when including multiple collections causes a cartesian explosion.",
    why: "N+1 is one of the most common production performance bugs. It is invisible in development with 10 rows and fatal with 10,000.",
    internals: "EF Core does not lazy-load by default; proxies must be enabled explicitly. `Include` translates to a JOIN or a split query. Change tracking builds the object graph. `AsNoTracking` avoids tracking overhead for read-only queries. `AsSplitQuery` issues separate queries per collection to avoid row multiplication.",
    example: "An order list page shows the customer name for each order. Project directly into `OrderListItemDto` with `CustomerName`, which generates a single JOIN query.",
    code: `// N+1 if lazy loading is enabled
var orders = await db.Orders.Take(100).ToListAsync();
foreach (var o in orders)
    Console.WriteLine(o.Customer.Name); // +1 query each

// Fix: project only what the page needs
var rows = await db.Orders
    .OrderByDescending(o => o.CreatedAt)
    .Take(100)
    .Select(o => new OrderListItemDto(
        o.Id, o.Total, o.Customer.Name))
    .ToListAsync();`,
    output: "One SQL query instead of 101.",
    useCases: ["List pages that display related data.", "API endpoints returning nested DTOs.", "Report queries over large graphs."],
    mistakes: ["Enabling lazy loading globally and relying on it in loops.", "Using `Include` for every navigation, producing huge joins.", "Forgetting `AsNoTracking` on read-only queries."],
    followUps: ["When would you use `AsSplitQuery`?", "How does change tracking affect memory?", "How do you log the SQL EF Core generates?"],
    shortAnswer: "N+1 happens when code loads a list and then triggers a query per item for a navigation property. Fix it with `Include`, or better, a projection that selects exactly the columns needed. Verify with SQL logging or a profiler.",
    related: ['ienumerable-vs-iqueryable', 'ef-core-tracking', 'sql-query-optimization'],
    tags: ['ef-core', 'performance', 'n+1'],
    ta: {
      title: 'EF Core-ல N+1 query problem-னா என்ன, எப்படி fix பண்றது?',
      summary: 'ஒரு list load பண்ணிட்டு ஒவ்வொரு row-க்கும் navigation property access பண்ணா, 1 + N queries போகும்.',
      shortAnswer: 'Include அல்லது தேவையான columns மட்டும் Select projection use பண்ணுங்க. Read-only-க்கு AsNoTracking. SQL log பார்த்து query count verify பண்ணுங்க.',
    },
  },
  {
    id: 'ef-core-tracking',
    title: 'How does change tracking work in EF Core, and when should you disable it?',
    difficulty: 'Intermediate',
    type: 'Scenario',
    category: 'csharp',
    topic: 'ef-core',
    summary: 'EF Core snapshots tracked entities, detects changes on `SaveChanges`, and generates UPDATE statements. Disable tracking for read-only queries to save memory and CPU.',
    explanation: "When a query returns entities, the context stores them in the change tracker with their original values. On `SaveChanges`, EF Core compares current values with the snapshot, builds an update for modified properties, and executes it in a transaction.\n\nFor read-only endpoints, tracking adds memory and CPU for no benefit. `AsNoTracking()` returns untracked entities. Projection to DTOs also avoids tracking and reduces data loaded.",
    why: "Tracking is what makes the unit-of-work pattern convenient: load, mutate, save. But it is pure overhead when nothing will be updated.",
    internals: "The tracker uses identity resolution: one instance per key per context. `AsNoTrackingWithIdentityResolution` avoids duplicates without full tracking. `Update` marks an entire graph as modified. `Attach` starts tracking in the Unchanged state. Detached entities cannot be saved until attached.",
    example: "A product listing API uses `AsNoTracking()` and projects to a DTO. An edit endpoint loads the tracked entity, changes a property and calls `SaveChanges`.",
    code: `// Read-only: no tracking, no snapshot cost
var products = await db.Products
    .AsNoTracking()
    .Where(p => p.IsActive)
    .Select(p => new ProductDto(p.Id, p.Name, p.Price))
    .ToListAsync();

// Update: tracking is useful here
var product = await db.Products.FindAsync(id);
product!.Price = newPrice;
await db.SaveChangesAsync();`,
    output: "The list query is cheaper; the update emits only the changed column.",
    useCases: ["High-volume read endpoints.", "Import jobs that attach and update many rows.", "APIs returning DTOs rather than entities."],
    mistakes: ["Using `AsNoTracking` and then expecting `SaveChanges` to persist modifications.", "Tracking thousands of entities in one context.", "Using a long-lived context for many requests."],
    followUps: ["What does `AsNoTrackingWithIdentityResolution` solve?", "How does `ExecuteUpdate` differ from tracked updates?", "Why is a long-lived DbContext a bad idea?"],
    shortAnswer: "EF Core snapshots tracked entities and diffs them on `SaveChanges` to build updates. Use tracking for write workflows and `AsNoTracking` or projection for reads. Keep contexts short-lived and scoped to a unit of work.",
    related: ['ef-core-n-plus-one', 'di-lifetimes', 'sql-transactions-acid'],
    tags: ['ef-core', 'tracking', 'performance'],
  },
  {
    id: 'nhibernate-vs-ef-core',
    title: 'NHibernate vs EF Core: what are the key differences?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'csharp',
    topic: 'nhibernate',
    summary: 'NHibernate is a mature, configuration-heavy ORM with a session model; EF Core is the modern Microsoft ORM with LINQ-first querying and lighter conventions.',
    explanation: "NHibernate grew from Java's Hibernate. It supports XML and fluent mappings, a first-level session cache, lazy loading by default, HQL and criteria queries, and very granular mapping control.\n\nEF Core is Microsoft's current ORM: code-first migrations, LINQ and expression-tree queries, async APIs, compiled queries and integration with ASP.NET Core DI. NHibernate remains common in long-lived enterprise applications.",
    why: "Teams inherit NHibernate codebases and need to reason about session lifetime and mapping. New projects almost always choose EF Core or Dapper.",
    internals: "NHibernate's `ISession` is a unit of work with an identity map. `ISessionFactory` is expensive and singleton. Lazy loading uses proxies. EF Core's `DbContext` plays a similar role. Both use change tracking, but EF Core's async support and SQL translation are more modern.",
    example: "A legacy banking app uses NHibernate with XML mappings and HQL. A new internal API uses EF Core with code-first migrations.",
    code: `// NHibernate
using var session = sessionFactory.OpenSession();
using var tx = session.BeginTransaction();
var orders = session.Query<Order>()
    .Where(o => o.Total > 1000)
    .ToList();
tx.Commit();

// EF Core
await using var db = new AppDbContext(options);
var orders = await db.Orders
    .Where(o => o.Total > 1000)
    .ToListAsync();`,
    output: "Both return the matching orders; session/context management differs.",
    useCases: ["Maintaining legacy NHibernate applications.", "Evaluating migration effort to EF Core.", "Choosing an ORM for a new service."],
    mistakes: ["Creating a session factory per request.", "Assuming NHibernate lazy loading behaves the same as EF Core.", "Migrating mappings without validating query plans."],
    followUps: ["What is the NHibernate first-level cache?", "How would you migrate a large NHibernate model?", "When is Dapper a better choice than either ORM?"],
    shortAnswer: "NHibernate is a mature ORM with rich mappings and a session/identity-map model. EF Core is the modern, LINQ-first Microsoft ORM with async support, migrations and tight ASP.NET Core integration. Both need careful session/context lifetime management.",
    related: ['ef-core-tracking', 'ef-core-n-plus-one', 'repository-pattern'],
    tags: ['nhibernate', 'ef-core', 'orm'],
  },
]
