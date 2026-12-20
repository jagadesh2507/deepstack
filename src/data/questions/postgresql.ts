import type { Question } from '../types'

export const postgresQuestions: Question[] = [
  {
    id: 'postgres-vs-mysql',
    title: 'PostgreSQL vs MySQL: how do you choose for a new application?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'postgresql',
    topic: 'pg-fundamentals',
    summary: 'PostgreSQL favours standards, extensibility and advanced querying; MySQL is simple, fast for common OLTP patterns and extremely widely deployed.',
    explanation: "PostgreSQL is an object-relational database with rich types (JSONB, arrays, ranges, enums), strong SQL standards compliance, powerful indexing (GIN, GiST, BRIN) and extensions such as PostGIS and pgvector.\n\nMySQL with InnoDB is a mature, simple relational database with excellent read performance, broad hosting support and a huge ecosystem. It defaults to Repeatable Read and uses clustered primary keys.\n\nThe honest answer: both can run most applications. Choose based on team experience, managed service availability, required types and operational constraints.",
    why: "Database choice is expensive to reverse. The decision should follow concrete requirements, not benchmark folklore.",
    internals: "PostgreSQL uses MVCC with heap tables and vacuum; MySQL InnoDB uses clustered indexes and undo logs. PostgreSQL handles complex queries and analytic workloads well. MySQL's optimizer is simpler and its replication topology is widely understood.",
    example: "A GIS product benefits from PostGIS. A high-volume CRUD app on a managed MySQL service may be cheaper to operate. A product needing JSONB plus relational integrity often picks PostgreSQL.",
    code: `-- PostgreSQL: JSONB with a GIN index
CREATE TABLE events (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    payload jsonb NOT NULL
);
CREATE INDEX ix_events_payload ON events USING gin (payload);

SELECT * FROM events WHERE payload @> '{"type":"signup"}';`,
    output: "PostgreSQL can query inside JSON documents efficiently.",
    useCases: ["Choosing a managed database for a new service.", "Evaluating migration cost.", "Supporting JSON, geospatial or vector workloads."],
    mistakes: ["Choosing based on a single benchmark.", "Ignoring operational experience on the team.", "Assuming MySQL cannot do complex queries or PostgreSQL cannot handle high write volume."],
    followUps: ["When would JSONB be a mistake?", "How does replication differ between the two?", "What workload would make you choose MySQL?"],
    shortAnswer: "Both are production-grade relational databases. PostgreSQL offers richer types, extensions and advanced SQL; MySQL offers simplicity and a vast managed ecosystem. Decide from requirements, team skills and operations, not benchmarks alone.",
    related: ['pg-jsonb-gin', 'pg-mvcc-vacuum', 'mysql-innodb-vs-myisam'],
    tags: ['postgresql', 'mysql', 'comparison'],
  },
  {
    id: 'pg-jsonb-gin',
    title: 'How does JSONB work in PostgreSQL, and when should you index it with GIN?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'postgresql',
    topic: 'pg-jsonb',
    summary: 'JSONB stores a parsed binary document. GIN indexes make containment and key-existence queries fast, but JSONB is not a replacement for relational columns.',
    explanation: "`json` stores the original text; `jsonb` stores a decomposed binary form that supports indexing and efficient operators. `payload @> '{\"status\":\"paid\"}'` checks containment, and `payload ? 'key'` checks key existence.\n\nA GIN index on the `jsonb` column accelerates these operators. `jsonb_path_ops` is smaller and faster for containment but supports fewer operators.",
    why: "Applications often receive semi-structured data. JSONB allows storing it without a schema migration while retaining queryability. But core relational fields still belong in typed columns for constraints, joins and compact indexes.",
    internals: "GIN builds an inverted index of keys and values. Updates to a large JSONB document rewrite the whole value and its index entries. `jsonb` does not preserve key order or duplicate keys. Expression indexes on a specific path are often smaller and faster than a full GIN index.",
    example: "An events table stores provider payloads in JSONB, while `type`, `user_id` and `created_at` remain normal columns for filtering and joins.",
    code: `CREATE TABLE events (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    type text NOT NULL,
    payload jsonb NOT NULL
);

CREATE INDEX ix_events_payload_gin
    ON events USING gin (payload jsonb_path_ops);

SELECT id, payload->>'email' AS email
FROM events
WHERE payload @> '{"plan":"pro"}'
  AND type = 'signup';`,
    output: "Returns matching events using the GIN index for containment.",
    useCases: ["Storing third-party webhook payloads.", "Flexible product attributes.", "Audit records with evolving shapes."],
    mistakes: ["Using JSONB for fields that need foreign keys or frequent joins.", "Updating one key by rewriting a huge document.", "Creating a GIN index on a column that is rarely queried."],
    followUps: ["What is the difference between `json` and `jsonb`?", "When is an expression index better than GIN?", "How do you enforce a schema inside JSONB?"],
    shortAnswer: "JSONB is a binary, indexable document type. GIN indexes accelerate containment and key-existence queries. Keep important fields as relational columns, and prefer targeted expression indexes when you query one path repeatedly.",
    related: ['postgres-vs-mysql', 'pg-index-types', 'pg-explain-analyze'],
    tags: ['postgresql', 'jsonb', 'indexes'],
  },
  {
    id: 'pg-mvcc-vacuum',
    title: 'How does PostgreSQL MVCC work, and why is VACUUM necessary?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'postgresql',
    topic: 'pg-transactions',
    summary: 'PostgreSQL keeps multiple row versions so readers never block writers. VACUUM reclaims dead versions and prevents transaction ID wraparound.',
    explanation: "An `UPDATE` writes a new row version and marks the old one as dead for future snapshots. Each transaction sees the versions visible to its snapshot. Readers do not block writers and writers do not block readers.\n\nDead versions accumulate until vacuum removes them. Autovacuum runs in the background. Without it, tables and indexes bloat, and the transaction ID counter can eventually wrap around, forcing a shutdown.",
    why: "MVCC is why PostgreSQL handles mixed read/write workloads smoothly. Vacuum is the price: it maintains the visibility map and reclaims space.",
    internals: "Each tuple has `xmin` and `xmax` transaction ids. Visibility is determined by the snapshot. `VACUUM` marks space reusable but does not return it to the OS; `VACUUM FULL` rewrites the table and takes an exclusive lock. `pg_stat_activity` and `pg_stat_user_tables` show long transactions and dead tuples.",
    example: "A long-running report holds an old snapshot, preventing vacuum from cleaning rows deleted after it started. This causes bloat. Monitoring long transactions is essential.",
    code: `-- Find tables with heavy dead tuples
SELECT relname, n_dead_tup, last_autovacuum
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC
LIMIT 10;

-- Manual maintenance (not a substitute for autovacuum)
VACUUM (ANALYZE) orders;`,
    output: "Lists bloated tables and refreshes statistics.",
    useCases: ["High-update OLTP tables.", "Diagnosing table bloat.", "Preventing transaction ID wraparound."],
    mistakes: ["Disabling autovacuum to reduce I/O.", "Running `VACUUM FULL` during peak traffic.", "Leaving idle-in-transaction sessions open for hours."],
    followUps: ["What is the visibility map?", "How does `VACUUM FULL` differ from `VACUUM`?", "What happens at transaction ID wraparound?"],
    shortAnswer: "MVCC stores row versions so readers and writers do not block each other. Dead versions are reclaimed by vacuum, which also updates statistics and prevents ID wraparound. Keep autovacuum healthy and avoid long transactions.",
    related: ['postgres-vs-mysql', 'sql-isolation-levels', 'pg-connection-pooling'],
    tags: ['postgresql', 'mvcc', 'vacuum'],
  },
  {
    id: 'pg-index-types',
    title: 'B-tree, GIN, GiST, BRIN: which PostgreSQL index should you use?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'postgresql',
    topic: 'pg-indexes',
    summary: 'B-tree is the default for equality and ranges; GIN for arrays and JSONB; GiST for geometric and full-text search; BRIN for huge, naturally ordered tables.',
    explanation: "**B-tree** handles `=`, `<`, `>`, `BETWEEN`, sorting and prefix `LIKE`. It is the right default for most columns.\n\n**GIN** is an inverted index for composite values: arrays, JSONB, full-text search. It is fast for containment but slower to update.\n\n**GiST** supports geometric data, ranges and nearest-neighbour queries. **BRIN** stores min/max summaries per block range, making it tiny and effective for append-only data such as time-series tables.",
    why: "Choosing the right access method determines whether a query is a fast index scan or a sequential scan. Each index type encodes a different kind of search.",
    internals: "B-tree stores sorted keys in pages. GIN stores entries per element with posting lists. GiST is a balanced tree of predicates. BRIN stores summaries for block ranges and only helps when values correlate with physical order. `CREATE INDEX CONCURRENTLY` avoids blocking writes.",
    example: "Tags stored in a `text[]` need GIN. A `created_at` column in a huge append-only table can use BRIN. Normal foreign keys and status columns use B-tree.",
    code: `CREATE INDEX ix_orders_customer ON orders (customer_id);
CREATE INDEX ix_events_payload ON events USING gin (payload);
CREATE INDEX ix_bookings_range ON bookings USING gist (period);
CREATE INDEX ix_metrics_time ON metrics USING brin (recorded_at);

-- Build without blocking writes
CREATE INDEX CONCURRENTLY ix_orders_status ON orders (status);`,
    output: "Each index serves a different query shape.",
    useCases: ["Full-text search with GIN.", "Time-series tables with BRIN.", "Range and geo queries with GiST."],
    mistakes: ["Creating a B-tree index for `LIKE '%term%'`, which cannot use it.", "Using BRIN on randomly ordered data.", "Building indexes without `CONCURRENTLY` on busy tables."],
    followUps: ["Why can't a B-tree help a leading-wildcard `LIKE`?", "When is a trigram index useful?", "What does `CREATE INDEX CONCURRENTLY` cost?"],
    shortAnswer: "Use B-tree by default, GIN for JSONB, arrays and full-text, GiST for geometric and range data, and BRIN for very large append-only tables. Match the index type to the operator, then verify with EXPLAIN.",
    related: ['pg-jsonb-gin', 'pg-partial-expression-index', 'clustered-vs-nonclustered-index'],
    tags: ['postgresql', 'indexes', 'gin', 'brin'],
  },
  {
    id: 'pg-explain-analyze',
    title: 'How do you use EXPLAIN ANALYZE to find a slow query?',
    difficulty: 'Advanced',
    type: 'Performance',
    category: 'postgresql',
    topic: 'pg-performance',
    summary: '`EXPLAIN ANALYZE` runs the query and shows actual time, rows and loops per node. Compare estimates with reality and inspect buffer usage.',
    explanation: "`EXPLAIN` shows the planner's estimated plan. `EXPLAIN ANALYZE` executes it and adds actual timing and row counts. `BUFFERS` adds shared and local buffer reads, which reveal I/O.\n\nStart at the node with the highest actual time. A large gap between estimated and actual rows often explains a bad join strategy. Look for sequential scans on large tables, nested loops with many iterations, and sorts or hash joins that spill to disk.",
    why: "Timing a query tells you it is slow; the plan tells you why. Estimates and actuals expose the planner's blind spots.",
    internals: "`ANALYZE` runs the query, so wrap writes in a transaction and roll back. `EXPLAIN (ANALYZE, BUFFERS)` includes cache hits. `auto_explain` can log plans of slow queries in production. Parallel workers appear as separate nodes with loop counts.",
    example: "A query estimated 10 rows but returned 200,000, causing a nested loop to execute 200,000 times. The fix is fresher statistics or a rewritten predicate.",
    code: `EXPLAIN (ANALYZE, BUFFERS, VERBOSE)
SELECT o.id, o.total, c.name
FROM orders o
JOIN customers c ON c.id = o.customer_id
WHERE o.created_at >= now() - interval '7 days'
ORDER BY o.total DESC
LIMIT 50;`,
    output: "Per-node actual time, rows, loops and buffer statistics.",
    useCases: ["Diagnosing p95 latency regressions.", "Validating a new index.", "Finding bad row estimates."],
    mistakes: ["Running `ANALYZE` on an `UPDATE` without a transaction.", "Optimising based on estimated cost alone.", "Testing with parameters that differ from production."],
    followUps: ["What do `loops` mean in an actual plan?", "How do you update statistics for one table?", "What causes a plan to spill to disk?"],
    shortAnswer: "Run `EXPLAIN (ANALYZE, BUFFERS)` and read actual time per node. Focus on the most expensive node, compare estimated and actual rows, and check for scans, loops and spills. Refresh statistics and re-measure.",
    related: ['sql-execution-plans', 'pg-index-types', 'sql-query-optimization'],
    tags: ['postgresql', 'explain', 'performance'],
  },
  {
    id: 'pg-upsert-on-conflict',
    title: 'How does INSERT ... ON CONFLICT (upsert) work in PostgreSQL?',
    difficulty: 'Intermediate',
    type: 'Coding',
    category: 'postgresql',
    topic: 'pg-fundamentals',
    summary: '`ON CONFLICT` handles unique violations by doing nothing or updating, making idempotent inserts safe under concurrency.',
    explanation: "`INSERT ... ON CONFLICT (key) DO UPDATE SET ...` inserts a row, or updates it when a unique constraint is violated. `DO NOTHING` silently skips conflicts.\n\nThis is safer than `SELECT` then `INSERT`, which has a race between the check and the write. The conflict target must match a unique index or constraint.",
    why: "Upserts are essential for idempotent ingestion, counters and sync jobs. Doing them in one statement removes application-level races.",
    internals: "PostgreSQL detects the conflict through the unique index during insertion. `DO UPDATE` can reference `excluded`, the proposed row. Concurrent upserts on the same key can still serialise, and `ON CONFLICT DO UPDATE` takes a row lock. `RETURNING` gives you the final row.",
    example: "A webhook consumer stores the latest status per external id. Repeated deliveries update the same row instead of failing.",
    code: `INSERT INTO sync_state (external_id, status, updated_at)
VALUES ('ord_123', 'shipped', now())
ON CONFLICT (external_id)
DO UPDATE SET
    status = EXCLUDED.status,
    updated_at = EXCLUDED.updated_at
RETURNING *;`,
    output: "One row is inserted or updated; the final row is returned.",
    useCases: ["Idempotent webhook processing.", "Counters and last-seen timestamps.", "Data sync from external systems."],
    mistakes: ["Omitting the conflict target and catching unrelated constraints.", "Assuming `DO NOTHING` tells you whether a row was inserted.", "Relying on upsert without a unique constraint."],
    followUps: ["How do you tell whether an insert or update happened?", "What is `excluded`?", "Can `ON CONFLICT` target a partial index?"],
    shortAnswer: "`ON CONFLICT` turns a unique violation into an update or a no-op within the same statement. It removes check-then-insert races. Target the exact unique constraint and use `RETURNING` for the resulting row.",
    related: ['pg-sequences-identity', 'sql-transactions-acid', 'pg-mvcc-vacuum'],
    tags: ['postgresql', 'upsert', 'idempotency'],
  },
  {
    id: 'pg-connection-pooling',
    title: 'Why does PostgreSQL need a connection pooler?',
    difficulty: 'Intermediate',
    type: 'Performance',
    category: 'postgresql',
    topic: 'pg-performance',
    summary: 'Each PostgreSQL connection is a backend process. Pools such as PgBouncer reuse a small number of connections across many clients.',
    explanation: "PostgreSQL forks a process per connection, each with memory overhead. Hundreds of idle connections consume RAM and context-switch overhead, and they do not improve throughput beyond the CPU and disk limits.\n\nA pooler keeps a small set of warm connections and multiplexes client requests. PgBouncer's transaction pooling gives the highest density but forbids session-level features such as prepared statements or advisory locks across transactions.",
    why: "Serverless functions and autoscaling app instances can create connection storms. Pooling is the standard defence and often the difference between a stable and a failing database.",
    internals: "PgBouncer supports session, transaction and statement pooling. Transaction pooling resets session state between transactions. Application-side pools (HikariCP, Npgsql) also help but each instance still opens real connections. `max_connections` should account for the pooler, not every app instance.",
    example: "Twenty app pods with a pool of 10 each open 200 connections. With PgBouncer in transaction mode, they can share 30 backend connections.",
    code: `# pgbouncer.ini
[databases]
app = host=db.internal port=5432 dbname=app

[pgbouncer]
listen_port = 6432
pool_mode = transaction
max_client_conn = 1000
default_pool_size = 30`,
    output: "Many clients share a bounded number of database connections.",
    useCases: ["Serverless and autoscaled workloads.", "Multi-tenant services.", "Protecting a database from connection storms."],
    mistakes: ["Setting a huge app-side pool per instance.", "Using transaction pooling with session-level prepared statements.", "Sizing the pool larger than the database can actually serve."],
    followUps: ["What is the difference between session and transaction pooling?", "How do you size a connection pool?", "What breaks with prepared statements in transaction mode?"],
    shortAnswer: "PostgreSQL uses a process per connection, so too many connections waste memory and hurt performance. Put PgBouncer in front, usually in transaction mode, and keep pools small. Size by database capacity, not by app instance count.",
    related: ['pg-mvcc-vacuum', 'pg-explain-analyze', 'concurrency-races'],
    tags: ['postgresql', 'pooling', 'operations'],
  },
  {
    id: 'pg-partial-expression-index',
    title: 'When should you use a partial or expression index in PostgreSQL?',
    difficulty: 'Advanced',
    type: 'Performance',
    category: 'postgresql',
    topic: 'pg-indexes',
    summary: 'Partial indexes cover a subset of rows; expression indexes cover a computed value. Both reduce index size and match specific query patterns.',
    explanation: "A partial index includes a `WHERE` clause, so it only stores rows that satisfy it. A query must include a compatible predicate for the planner to use it.\n\nAn expression index indexes the result of a function, such as `lower(email)`, enabling fast case-insensitive lookups. The query must use the same expression for the index to match.",
    why: "Full indexes on low-selectivity or rarely queried columns waste space and slow writes. Targeted indexes are smaller, cheaper to maintain and faster to scan.",
    internals: "The planner matches partial indexes against the query's predicates. Expression indexes are only usable when the query contains the identical expression, so consistency matters. Unique partial indexes enforce conditional uniqueness, such as one active subscription per user.",
    example: "Most orders are `completed`, but the dashboard only queries `pending` ones. A partial index on pending rows is tiny. A unique partial index can enforce one open cart per customer.",
    code: `-- Only pending orders are indexed
CREATE INDEX ix_orders_pending
    ON orders (created_at)
    WHERE status = 'pending';

-- Case-insensitive email lookup
CREATE INDEX ix_users_email_lower
    ON users (lower(email));

SELECT * FROM users WHERE lower(email) = 'asha@example.com';`,
    output: "The planner uses a small partial or expression index instead of a full scan.",
    useCases: ["Queue tables dominated by completed rows.", "Soft-deleted records excluded from lookups.", "Case-insensitive unique constraints."],
    mistakes: ["Expecting a partial index to be used when the query omits the predicate.", "Creating an expression index but querying with a different expression.", "Adding partial indexes for every status value."],
    followUps: ["How does a unique partial index enforce conditional uniqueness?", "Why must the query expression match exactly?", "What does the planner do when the predicate is implied but not written?"],
    shortAnswer: "Use a partial index for a frequently queried subset and an expression index for computed lookups such as `lower(email)`. They are smaller and faster than broad indexes, but only when the query matches the predicate or expression exactly.",
    related: ['pg-index-types', 'pg-jsonb-gin', 'composite-index-leftmost-prefix'],
    tags: ['postgresql', 'indexes', 'optimization'],
  },
  {
    id: 'pg-sequences-identity',
    title: 'SERIAL vs IDENTITY vs UUID: how should you generate primary keys in PostgreSQL?',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'postgresql',
    topic: 'pg-fundamentals',
    summary: 'Prefer `GENERATED ... AS IDENTITY` over `SERIAL`. Use UUIDs when ids must be generated client-side or must not leak ordering and volume.',
    explanation: "`SERIAL` is a shorthand that creates an integer column with a sequence default. It has permission and ownership quirks. `GENERATED ALWAYS AS IDENTITY` is the SQL-standard replacement with clearer semantics.\n\nUUIDs are 128-bit identifiers that can be generated anywhere without coordination. Random UUIDv4 values hurt index locality; UUIDv7 is time-ordered and much friendlier to B-trees.",
    why: "The primary key type affects insert performance, storage, replication and API design. Sequences are compact and fast; UUIDs enable distributed generation but cost more space.",
    internals: "Sequences are non-transactional: a rolled-back insert still consumes a value, leaving gaps. Identity columns use sequences internally. A random UUID primary key causes random B-tree inserts and page splits; time-ordered UUIDs reduce this. PostgreSQL 18 adds `uuidv7()`.",
    example: "An internal orders table uses a bigint identity key. A multi-tenant sync API uses UUIDs so clients can create ids offline without collisions.",
    code: `CREATE TABLE orders (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE documents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL
);`,
    output: "Orders get compact sequential ids; documents get globally unique ids.",
    useCases: ["Internal tables with high insert volume.", "Public APIs where ids are exposed.", "Offline or client-generated identifiers."],
    mistakes: ["Assuming sequence values are gapless.", "Using random UUIDs as a clustered key in InnoDB without understanding the cost.", "Exposing sequential ids where enumeration is a security concern."],
    followUps: ["Why do sequences leave gaps?", "What is UUIDv7 and why does it help?", "How would you hide sequential ids in a public API?"],
    shortAnswer: "Use `GENERATED AS IDENTITY` with bigint for compact, fast internal keys. Use UUIDs when ids must be globally unique or generated client-side, and prefer time-ordered UUIDs for index locality. Gaps in sequences are normal.",
    related: ['pg-upsert-on-conflict', 'mysql-clustered-primary-key', 'sd-design-url-shortener'],
    tags: ['postgresql', 'primary-keys', 'uuid'],
  },
]
