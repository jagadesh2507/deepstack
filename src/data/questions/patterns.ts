import type { Question } from '../types'

export const patternQuestions: Question[] = [
  {
    id: 'repository-pattern',
    title: 'Is the repository pattern still useful with EF Core?',
    difficulty: 'Intermediate',
    type: 'Architecture',
    category: 'patterns',
    topic: 'patterns-architectural',
    summary: 'A repository can isolate domain code from persistence and make testing easier, but wrapping every EF Core method adds indirection without value.',
    explanation: "The repository pattern exposes collection-like access to aggregates: `GetById`, `Add`, `Remove`, and query methods meaningful to the domain. It hides persistence details and centralises query logic.\n\nEF Core's `DbContext` is already a unit of work and its `DbSet<T>` is already a repository. Adding a generic `IRepository<T>` with `GetAll`, `Find`, `Add`, `Update`, `Delete` often duplicates the ORM and leaks `IQueryable` anyway.",
    why: "The pattern is valuable when it protects domain boundaries or supports multiple data sources. It is harmful when it is ceremony around an ORM.",
    internals: "Repositories usually share a `DbContext` scoped per request. Returning `IQueryable` lets callers compose queries but couples them to EF Core and can cause unbounded queries. Returning materialised aggregates keeps the boundary but can be inefficient for read models. CQRS often separates write repositories from read queries.",
    example: "An `IOrderRepository` with `GetWithLinesAsync` and `Add` expresses domain intent. A generic CRUD repository over every entity adds no meaning.",
    code: `public interface IOrderRepository
{
    Task<Order?> GetWithLinesAsync(Guid id, CancellationToken ct);
    Task<IReadOnlyList<Order>> GetOverdueAsync(DateOnly today, CancellationToken ct);
    void Add(Order order);
}

public sealed class OrderRepository(AppDbContext db) : IOrderRepository
{
    public Task<Order?> GetWithLinesAsync(Guid id, CancellationToken ct)
        => db.Orders
             .Include(o => o.Lines)
             .FirstOrDefaultAsync(o => o.Id == id, ct);

    public void Add(Order order) => db.Orders.Add(order);
}`,
    output: "Domain code depends on an intention-revealing interface, not on EF Core query syntax.",
    useCases: ["Domain-driven design aggregates.", "Supporting multiple persistence providers.", "Centralising complex query logic."],
    mistakes: ["Creating a generic repository that mirrors every `DbSet` method.", "Leaking `IQueryable` and calling it abstraction.", "Adding a repository only to satisfy a pattern checklist."],
    followUps: ["How does the unit of work pattern relate?", "When would you return `IQueryable` deliberately?", "How does CQRS change repository design?"],
    shortAnswer: "Use a repository when it expresses domain intent, hides persistence or supports multiple sources. Avoid generic CRUD wrappers around EF Core. Return materialised aggregates or purposeful queries rather than leaking `IQueryable`.",
    related: ['ef-core-tracking', 'microservices-vs-monolith', 'di-lifetimes'],
    tags: ['patterns', 'repository', 'ef-core'],
  },
  {
    id: 'strategy-pattern',
    title: 'How does the strategy pattern replace long if/else chains?',
    difficulty: 'Intermediate',
    type: 'Coding',
    category: 'patterns',
    topic: 'patterns-behavioural',
    summary: 'Strategy encapsulates interchangeable algorithms behind a common interface, selected at runtime instead of branching through conditionals.',
    explanation: "When a method branches on a type or mode to choose behaviour, each new case edits the same method. The strategy pattern extracts each algorithm into its own class implementing a common interface. The caller selects or receives the right strategy.\n\nIn .NET, strategies are usually registered in DI and selected by a key or resolved from a dictionary of implementations.",
    why: "It applies the open/closed principle: new behaviour is a new class, not another `if`. Each strategy is independently testable and readable.",
    internals: "Selection can be explicit (the caller passes the strategy), keyed (a dictionary of factories), or resolved from DI by a marker interface. Avoid a service locator inside the domain. Stateless strategies can be singletons; stateful ones need care with lifetimes.",
    example: "Shipping cost calculation: standard, express and international. Each implements `IShippingStrategy` with a `Calculate` method.",
    code: `public interface IShippingStrategy
{
    string Key { get; }
    decimal Calculate(Order order);
}

public sealed class ExpressShipping : IShippingStrategy
{
    public string Key => "express";
    public decimal Calculate(Order order) => order.Weight * 12m + 50m;
}

public sealed class ShippingCalculator(
    IEnumerable<IShippingStrategy> strategies)
{
    public decimal Calculate(string method, Order order)
    {
        var strategy = strategies.First(s => s.Key == method);
        return strategy.Calculate(order);
    }
}`,
    output: "Adding a new shipping method means adding a class, not editing the calculator.",
    useCases: ["Pricing and discount rules.", "Payment providers.", "Compression or export formats."],
    mistakes: ["Creating a strategy class for logic that will never vary.", "Using a service locator to pick strategies inside domain code.", "Forgetting to validate that no strategy matches the key."],
    followUps: ["How does strategy differ from the factory pattern?", "How would you select a strategy with DI keys?", "When is a switch expression simpler?"],
    shortAnswer: "Strategy puts each interchangeable algorithm behind a shared interface and selects one at runtime. It removes growing conditionals and makes each algorithm testable. Use it when variation is real, not for every branch.",
    related: ['solid-principles', 'di-lifetimes', 'repository-pattern'],
    tags: ['patterns', 'strategy', 'design'],
  },
  {
    id: 'singleton-pitfalls',
    title: 'What are the pitfalls of the singleton pattern?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'patterns',
    topic: 'patterns-creational',
    summary: 'Singletons introduce global mutable state, hidden dependencies and test isolation problems. Prefer DI-managed single instances when you need one shared object.',
    explanation: "The classic singleton enforces one instance with a private constructor and a static accessor. It looks convenient but creates global state that any code can reach, making behaviour order-dependent and tests leak into each other.\n\nIn modern .NET, registering a service as a singleton in the DI container gives one instance without a static accessor. Dependencies remain explicit and tests can substitute a different implementation.",
    why: "Hidden global state makes systems hard to reason about and parallelise. The pattern is often chosen for convenience rather than a real requirement.",
    internals: "Static singletons are initialised per process and live until the process ends. They must be thread-safe if they hold mutable state. In a DI container, a singleton is scoped to the root provider and disposed at shutdown. A singleton must never depend on a scoped service.",
    example: "A configuration reader or cache can be a DI singleton. A static `AppState.Instance` used by every class is a testability and concurrency hazard.",
    code: `// Prefer DI over a static singleton
builder.Services.AddSingleton<IClock, SystemClock>();
builder.Services.AddSingleton<ICache, RedisCache>();

// Testable: replace the implementation in tests
var services = new ServiceCollection();
services.AddSingleton<IClock, FakeClock>();`,
    output: "One shared instance with explicit, replaceable dependencies.",
    useCases: ["Shared configuration and clocks.", "Caches and connection factories.", "Cross-cutting infrastructure services."],
    mistakes: ["Using a static singleton to avoid passing dependencies.", "Storing mutable request-specific state in a singleton.", "Forgetting thread safety for shared mutable fields."],
    followUps: ["How does a DI singleton differ from a static singleton?", "Why is a singleton with scoped dependencies dangerous?", "When is a static class acceptable?"],
    shortAnswer: "Singletons create global state, hidden dependencies and test isolation problems. Prefer registering a single instance in DI so dependencies stay explicit. Ensure thread safety and never capture scoped services in a singleton.",
    related: ['di-lifetimes', 'strategy-pattern', 'repository-pattern'],
    tags: ['patterns', 'singleton', 'di'],
  },
]
