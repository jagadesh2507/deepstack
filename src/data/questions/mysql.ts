import type { Question } from '../types'

export const mysqlQuestions: Question[] = [
  {
    id: 'mysql-innodb-vs-myisam',
    title: 'InnoDB vs MyISAM: why is InnoDB the default?',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'mysql',
    topic: 'mysql-fundamentals',
    summary: 'InnoDB supports transactions, row-level locking, foreign keys and crash recovery. MyISAM has none of these and is legacy.',
    explanation: "InnoDB is the transactional storage engine: ACID transactions, row-level locking, foreign keys, MVCC and redo/undo logs for crash recovery.\n\nMyISAM uses table-level locking, has no transactions or foreign keys, and can lose data or require repairs after a crash. It is retained for legacy compatibility and some read-only use cases.",
    why: "Most applications need transactions and concurrency. Choosing MyISAM for a table that later needs transactions or reliable recovery is a painful migration.",
    internals: "InnoDB stores data in a clustered primary-key B-tree, uses a buffer pool, and writes changes to a redo log before flushing data pages. MyISAM has separate data and index files and relies on table locks. InnoDB supports online DDL and crash-safe replication.",
    example: "An orders table with payments must use InnoDB. A static lookup table could technically use MyISAM, but the operational simplification of one engine usually wins.",
    code: `CREATE TABLE orders (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    total DECIMAL(12,2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

SHOW TABLE STATUS LIKE 'orders';`,
    output: "Shows InnoDB as the engine with transaction support.",
    useCases: ["Any table with writes and transactions.", "Foreign-key relationships.", "Crash-safe production data."],
    mistakes: ["Mixing engines in one schema and expecting transactions to cover both.", "Using MyISAM for full-text search in modern MySQL; InnoDB supports it.", "Assuming MyISAM is faster for all reads."],
    followUps: ["What is the InnoDB buffer pool?", "How does InnoDB recover after a crash?", "What are the trade-offs of table-level locking?"],
    shortAnswer: "InnoDB is transactional, row-locking, crash-safe and supports foreign keys. MyISAM is legacy with table locks and no transactions. Use InnoDB for essentially everything.",
    related: ['mysql-clustered-primary-key', 'mysql-repeatable-read-gap-locks', 'postgres-vs-mysql'],
    tags: ['mysql', 'innodb', 'storage-engines'],
  },
  {
    id: 'mysql-clustered-primary-key',
    title: 'How does the InnoDB clustered primary key affect performance?',
    difficulty: 'Advanced',
    type: 'Performance',
    category: 'mysql',
    topic: 'mysql-indexes',
    summary: 'InnoDB stores rows inside the primary-key B-tree, and secondary indexes point to the primary key. The PK choice affects every lookup.',
    explanation: "InnoDB is an index-organised table: the primary key is the clustered index and the leaf pages contain the full row. Secondary indexes store the primary key value, so a secondary lookup requires a second lookup in the clustered index.\n\nA long or random primary key makes every secondary index larger and causes random inserts and page splits. A compact, monotonically increasing key keeps inserts sequential.",
    why: "The primary key is copied into every secondary index. Choosing a 36-character UUID instead of an 8-byte bigint multiplies index size and I/O across the schema.",
    internals: "InnoDB page size is 16 KB by default. Inserts into a random PK land on random pages, causing dirty page flushing and fragmentation. `AUTO_INCREMENT` values are monotonic per instance. Secondary indexes use the PK as the row pointer, so a covering secondary index implicitly covers the PK columns.",
    example: "A `users` table with a bigint auto-increment id and a secondary index on email. The email index stores the id; fetching the name requires the clustered index lookup.",
    code: `CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    name VARCHAR(120) NOT NULL,
    UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

-- InnoDB can use the email index, then the PK, to get name
SELECT name FROM users WHERE email = 'asha@example.com';`,
    output: "One secondary-index lookup plus one clustered-index lookup.",
    useCases: ["Schema design for high-write tables.", "Choosing between bigint and UUID keys.", "Optimising secondary index size."],
    mistakes: ["Using random UUIDs as the primary key without measuring the write cost.", "Adding a surrogate key and forgetting it is copied into every secondary index.", "Assuming secondary indexes store row addresses like other engines."],
    followUps: ["Why does a secondary index lookup need the clustered index?", "How does `AUTO_INCREMENT` behave with multiple writers?", "What is an index-organised table?"],
    shortAnswer: "InnoDB stores the full row in the primary-key B-tree and puts the PK value in every secondary index. Use a small, increasing primary key, and remember secondary lookups usually require a second clustered-index lookup.",
    related: ['mysql-innodb-vs-myisam', 'mysql-explain', 'clustered-vs-nonclustered-index'],
    tags: ['mysql', 'innodb', 'primary-key', 'indexes'],
    ta: {
      title: 'InnoDB clustered primary key performance-ஐ எப்படி affect பண்ணும்?',
      summary: 'InnoDB-ல row முழுவதும் primary key B-tree-ல தான் இருக்கும். Secondary index-ல PK value மட்டும் store ஆகும்.',
      shortAnswer: 'சின்ன, increasing bigint PK use பண்ணுங்க. Random UUID PK வைத்தா insert random ஆகி index size-வும் I/O-வும் அதிகமாகும்.',
    },
  },
  {
    id: 'mysql-repeatable-read-gap-locks',
    title: 'Why does MySQL use gap locks, and how do they cause deadlocks?',
    difficulty: 'Expert',
    type: 'Debugging',
    category: 'mysql',
    topic: 'mysql-transactions',
    summary: 'InnoDB uses next-key locks (record + gap) under Repeatable Read to prevent phantoms, which can deadlock concurrent range inserts.',
    explanation: "Repeatable Read must prevent other transactions from inserting rows that would appear in a range you already read. InnoDB achieves this with next-key locks: a record lock plus a gap lock on the space before it.\n\nTwo transactions that lock overlapping gaps and then insert can deadlock. Gap locks are released on commit and do not apply to unique index equality lookups that find a row.",
    why: "Gap locking is the mechanism behind MySQL's strongest default isolation guarantee. It is also the source of many surprising deadlocks in insert-heavy workloads.",
    internals: "InnoDB locks index records, not rows. A range scan locks the gaps between records. `SELECT ... FOR UPDATE` and `UPDATE` take next-key locks; plain reads are consistent snapshots. Setting `innodb_locks_unsafe_for_binlog` was removed; use Read Committed to reduce gap locking when appropriate.",
    example: "Two sessions both `SELECT ... WHERE id BETWEEN 10 AND 20 FOR UPDATE`, then insert id 15. Each holds a gap lock the other needs, and one is rolled back.",
    code: `-- Session A
BEGIN;
SELECT * FROM orders WHERE id BETWEEN 10 AND 20 FOR UPDATE;
INSERT INTO orders (id, total) VALUES (15, 100);

-- Session B (concurrent)
BEGIN;
SELECT * FROM orders WHERE id BETWEEN 10 AND 20 FOR UPDATE;
INSERT INTO orders (id, total) VALUES (16, 200);`,
    output: "One transaction becomes a deadlock victim under overlapping gap locks.",
    useCases: ["Diagnosing MySQL deadlocks.", "Choosing isolation level for insert-heavy tables.", "Designing queue tables."],
    mistakes: ["Assuming Repeatable Read only locks existing rows.", "Using large range locks in long transactions.", "Blaming the application when the lock graph shows gap contention."],
    followUps: ["How do you inspect the latest deadlock with `SHOW ENGINE INNODB STATUS`?", "When does Read Committed reduce gap locking?", "Do unique index equality lookups take gap locks?"],
    shortAnswer: "Under Repeatable Read, InnoDB uses next-key locks to stop phantoms. Overlapping gap locks plus inserts can deadlock. Keep transactions short, lock narrow ranges, and consider Read Committed when phantom protection is not required.",
    related: ['sql-deadlocks', 'sql-isolation-levels', 'mysql-innodb-vs-myisam'],
    tags: ['mysql', 'locking', 'deadlocks'],
  },
  {
    id: 'mysql-explain',
    title: 'How do you read MySQL EXPLAIN output?',
    difficulty: 'Advanced',
    type: 'Performance',
    category: 'mysql',
    topic: 'mysql-performance',
    summary: 'Check `type`, `key`, `rows` and `Extra`: full scans, missing indexes, low selectivity and filesorts are the usual culprits.',
    explanation: "`EXPLAIN` shows one row per table access. `type` ranks access methods from `const` and `eq_ref` (good) through `range` and `index` to `ALL` (full scan). `key` shows the chosen index; `rows` estimates how many rows will be examined; `Extra` reveals `Using filesort`, `Using temporary` or `Using index`.\n\n`EXPLAIN ANALYZE` (MySQL 8.0.18+) runs the query and shows actual timings and loops in tree format.",
    why: "The output quickly separates an index problem from a query-shape problem. A low `rows` estimate with a full scan points directly at a missing index.",
    internals: "The optimizer uses index statistics and cost estimates. `Using index` means a covering index. `Using where` after an index scan means post-filtering. `Using filesort` means an extra sort, often because the index order does not match the `ORDER BY`. `Using temporary` often accompanies `GROUP BY` or `DISTINCT`.",
    example: "A query filtering on `status` shows `type: ALL` and `rows: 2,000,000`. Adding an index on `(status, created_at)` changes it to a range scan with far fewer rows.",
    code: `EXPLAIN
SELECT id, total
FROM orders
WHERE status = 'pending'
ORDER BY created_at DESC
LIMIT 50;

-- MySQL 8.0.18+
EXPLAIN ANALYZE
SELECT id, total
FROM orders
WHERE status = 'pending'
ORDER BY created_at DESC
LIMIT 50;`,
    output: "Shows access type, chosen key, estimated rows and extra operations.",
    useCases: ["Slow query triage.", "Verifying an index is used.", "Spotting filesorts and temporary tables."],
    mistakes: ["Reading only the `rows` column without `type`.", "Ignoring `Using filesort` on large result sets.", "Optimising with a test dataset that has different statistics."],
    followUps: ["What does `Using index condition` mean?", "How does a covering index appear in EXPLAIN?", "What is the difference between `index` and `ALL` access types?"],
    shortAnswer: "Read `type` to see how rows are accessed, `key` for the index used, `rows` for the estimated work, and `Extra` for sorts, temporary tables or covering scans. Aim for `const`, `eq_ref`, `ref` or a narrow `range`, not `ALL`.",
    related: ['mysql-clustered-primary-key', 'sql-execution-plans', 'sql-query-optimization'],
    tags: ['mysql', 'explain', 'performance'],
  },
  {
    id: 'mysql-utf8mb4',
    title: 'Why should MySQL use utf8mb4 instead of utf8?',
    difficulty: 'Beginner',
    type: 'Debugging',
    category: 'mysql',
    topic: 'mysql-fundamentals',
    summary: 'MySQL `utf8` is a three-byte subset that cannot store emoji or many characters. `utf8mb4` is full UTF-8.',
    explanation: "MySQL's `utf8` alias means `utf8mb3`, limited to three bytes per character. It cannot store four-byte characters such as emoji or some CJK extensions. Inserting them fails or truncates.\n\n`utf8mb4` supports the full Unicode range. Character sets apply at the server, database, table, column and connection levels, and mismatches cause mojibake or collation errors.",
    why: "User-generated content inevitably contains emoji. A schema that cannot store it will fail in production, often with a confusing 'incorrect string value' error.",
    internals: "`utf8mb4_0900_ai_ci` is the modern default collation in MySQL 8. Index key length limits depend on bytes per character, so a `VARCHAR(255)` utf8mb4 index needs 1,020 bytes. Older MySQL versions may need shorter indexes or `innodb_large_prefix`.",
    example: "A chat message with an emoji fails on a `utf8` column. Converting the table and connection to `utf8mb4` fixes it.",
    code: `ALTER TABLE messages
    CONVERT TO CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

-- Connection charset matters too
SET NAMES utf8mb4;`,
    output: "Emoji and other four-byte characters are stored correctly.",
    useCases: ["Chat, comments and social content.", "International product names.", "Any user-generated text."],
    mistakes: ["Changing the table but not the connection charset.", "Assuming `utf8mb4` only affects storage size.", "Creating indexes that exceed the key length limit."],
    followUps: ["What is a collation?", "Why does connection charset matter?", "How does utf8mb4 affect index size?"],
    shortAnswer: "MySQL's `utf8` is a three-byte subset that cannot store emoji. Use `utf8mb4` for full Unicode at the database, table, column and connection levels, and account for the extra index bytes.",
    related: ['mysql-innodb-vs-myisam', 'mysql-replication-lag', 'postgres-vs-mysql'],
    tags: ['mysql', 'unicode', 'debugging'],
  },
  {
    id: 'mysql-replication-lag',
    title: 'What causes MySQL replication lag and how do you handle it?',
    difficulty: 'Advanced',
    type: 'Scenario',
    category: 'mysql',
    topic: 'mysql-performance',
    summary: 'A single-threaded replica or long transactions can fall behind the primary. Read-after-write consistency needs a strategy.',
    explanation: "MySQL replication is asynchronous by default: the primary writes the binlog and the replica applies it. Lag grows when the replica cannot apply events as fast as they are produced, often due to long transactions, heavy write bursts, or limited replica hardware.\n\nApplications that read from replicas can serve stale data. Solutions include routing reads to the primary after a write, tracking a log position, or using semi-synchronous replication for stronger guarantees.",
    why: "Lag is a correctness issue, not just a performance metric. A user who updates a profile and immediately reloads may see the old value.",
    internals: "MySQL 8 uses a multithreaded replica with `replica_parallel_workers`. The applier can parallelise by database or by transaction dependencies. GTID replication makes failover and position tracking easier. `SHOW REPLICA STATUS` reports `Seconds_Behind_Source` and the applied position.",
    example: "An e-commerce checkout writes an order to the primary, then redirects to an order page that reads a replica. The page 404s until the replica catches up.",
    code: `-- On the replica
SHOW REPLICA STATUS\\G
-- Check: Replica_IO_Running, Replica_SQL_Running,
--        Seconds_Behind_Source, Retrieved_Gtid_Set

-- On the primary
SHOW MASTER STATUS;`,
    output: "Shows replication health, applied GTIDs and lag in seconds.",
    useCases: ["Read-scaling with replicas.", "Failover planning.", "Debugging stale reads after writes."],
    mistakes: ["Assuming `Seconds_Behind_Source` is always accurate.", "Sending read-after-write traffic to a lagging replica.", "Running huge transactions that block the applier."],
    followUps: ["What is semi-synchronous replication?", "How do GTIDs simplify failover?", "How would you implement read-your-writes consistency?"],
    shortAnswer: "Lag happens when replicas apply the binlog slower than the primary generates it. Monitor it, avoid long transactions, parallelise the applier, and route read-after-write traffic to the primary or wait for a known GTID.",
    related: ['mysql-utf8mb4', 'mysql-repeatable-read-gap-locks', 'sd-consistency-models'],
    tags: ['mysql', 'replication', 'consistency'],
  },
]
