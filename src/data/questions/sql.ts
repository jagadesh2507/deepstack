import type { Question } from '../types'

export const sqlQuestions: Question[] = [
  {
    id: 'inner-join-vs-left-join',
    title: 'INNER JOIN vs LEFT JOIN: how do they differ and when does the choice change results?',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'sql',
    topic: 'joins',
    summary: 'INNER JOIN keeps only matched rows; LEFT JOIN keeps every row from the left table and fills unmatched columns with NULL.',
    explanation: "An `INNER JOIN` returns rows where the join condition matches in both tables. Rows without a match disappear.\n\nA `LEFT JOIN` returns all rows from the left table. When no right-side row matches, the right columns are `NULL`. A `RIGHT JOIN` is the mirror image, and a `FULL OUTER JOIN` keeps unmatched rows from both sides.",
    why: "The join type expresses a business question: \"only customers with orders\" versus \"all customers, with their orders if any\". Choosing wrongly silently drops rows, which is far worse than an error.",
    internals: "The optimizer may use a nested loop, hash join or merge join. A `LEFT JOIN` cannot be freely reordered like an inner join because unmatched left rows must be preserved. Filtering the right table in the `WHERE` clause after a left join often turns it into an inner join unintentionally.",
    example: "A dashboard lists every customer and their last order. Customers with no orders must still appear, so a left join is required.",
    code: `-- Only customers who have at least one order
SELECT c.Name, o.Id
FROM Customers c
INNER JOIN Orders o ON o.CustomerId = c.Id;

-- Every customer, including those without orders
SELECT c.Name, o.Id
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id;`,
    output: "The first query omits customers with no orders; the second includes them with a NULL order id.",
    useCases: ["Customer and order reporting.", "Optional relationships such as a profile photo.", "Finding missing rows with a left join plus `IS NULL`."],
    mistakes: ["Putting a right-table filter in `WHERE` after a left join, which removes the NULL rows.", "Using `INNER JOIN` for an optional relationship and losing records.", "Forgetting that `COUNT(column)` ignores NULLs while `COUNT(*)` does not."],
    followUps: ["How do you find customers with no orders?", "What is the difference between a left join and a left anti join?", "Why does a filter on the right table change a left join into an inner join?"],
    shortAnswer: "INNER JOIN returns only matching rows. LEFT JOIN preserves all left rows and null-extends unmatched ones. Put right-table filters in the ON clause when you want to keep unmatched left rows.",
    related: ['where-vs-having', 'null-handling-sql', 'exists-vs-in'],
    tags: ['joins', 'sql'],
    ta: {
      title: 'INNER JOIN vs LEFT JOIN — வித்தியாசம் என்ன?',
      summary: 'INNER JOIN match ஆன rows மட்டும் தரும்; LEFT JOIN left table-ல எல்லா rows-ஐயும் தரும், match இல்லாததுக்கு NULL.',
      shortAnswer: 'எல்லா customers-ஐயும் காட்டணும்னா LEFT JOIN. Right table filter-ஐ WHERE-ல போட்டா அது தெரியாம INNER JOIN ஆயிடும், ON-ல போடணும்.',
    },
  },
  {
    id: 'where-vs-having',
    title: 'What is the difference between WHERE and HAVING?',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'sql',
    topic: 'sql-fundamentals',
    summary: '`WHERE` filters rows before grouping; `HAVING` filters groups after aggregation.',
    explanation: "SQL evaluates a query roughly as: `FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`. `WHERE` sees individual rows and cannot reference aggregate functions.\n\n`HAVING` runs after grouping and can filter on `COUNT`, `SUM`, `AVG` and grouped columns. Filtering early with `WHERE` is usually cheaper because fewer rows reach the aggregation step.",
    why: "Using `HAVING` for row-level filters forces the database to aggregate rows that will be discarded, and some engines reject non-grouped columns. Correct placement is both a correctness and performance concern.",
    internals: "The optimizer can push some `HAVING` predicates down to `WHERE` when they do not reference aggregates, but you should not rely on it for clarity. `WHERE` runs before grouping, so it can use an index to reduce rows. `HAVING` operates on the grouped result and may require a temporary table or sort. Aliases from the `SELECT` list are visible to `HAVING` in MySQL and PostgreSQL, but not in SQL Server.",
    example: "Find active orders over 1,000 with at least three line items: `WHERE` filters status and amount, `HAVING` filters the line-item count.",
    code: `SELECT CustomerId, COUNT(*) AS OrderCount, SUM(Total) AS Revenue
FROM Orders
WHERE Status = 'Paid'          -- row filter
GROUP BY CustomerId
HAVING COUNT(*) >= 3            -- group filter
ORDER BY Revenue DESC;`,
    output: "One row per customer with at least three paid orders.",
    useCases: ["Customer revenue reports.", "Detecting duplicate groups.", "Filtering aggregated metrics."],
    mistakes: ["Trying to use `COUNT(*)` in `WHERE`.", "Filtering a non-aggregated column in `HAVING` unnecessarily.", "Assuming `WHERE` can see `SELECT` aliases; most engines cannot."],
    followUps: ["Can `HAVING` reference a `SELECT` alias in PostgreSQL?", "What is the logical order of SQL execution?", "How would you filter on a window function result?"],
    shortAnswer: "`WHERE` filters individual rows before grouping. `HAVING` filters groups after aggregation. Put row conditions in `WHERE` for correctness and performance, and reserve `HAVING` for aggregate conditions.",
    related: ['inner-join-vs-left-join', 'window-functions', 'null-handling-sql'],
    tags: ['grouping', 'sql'],
  },
  {
    id: 'null-handling-sql',
    title: 'Why does `NULL = NULL` return unknown, and how should you handle NULLs?',
    difficulty: 'Intermediate',
    type: 'Debugging',
    category: 'sql',
    topic: 'sql-fundamentals',
    summary: 'NULL means unknown, so comparisons produce UNKNOWN rather than true. Use `IS NULL`, `COALESCE` and null-safe comparisons deliberately.',
    explanation: "SQL uses three-valued logic: true, false and unknown. `NULL = NULL` evaluates to unknown, and a `WHERE` clause keeps only rows where the predicate is true. So a comparison against NULL never matches.\n\nUse `IS NULL` / `IS NOT NULL` to test for absence. Use `COALESCE(a, b)` to substitute a default. `NOT IN` with a NULL in the list returns no rows at all, a classic trap.",
    why: "NULL represents missing or inapplicable data, not zero or an empty string. Treating it as a value produces silently wrong reports.",
    internals: "Most engines store a null bitmap alongside the row. Aggregate functions ignore NULLs, except `COUNT(*)`. `NULLS FIRST`/`NULLS LAST` control ordering. PostgreSQL supports `IS DISTINCT FROM` for null-safe inequality; MySQL uses the `<=>` operator.",
    example: "A `ManagerId` column is NULL for the CEO. A query `WHERE ManagerId <> 5` excludes the CEO, which may or may not be intended.",
    code: `-- Wrong: never matches when ManagerId is NULL
SELECT * FROM Employees WHERE ManagerId <> 5;

-- Correct: include employees with no manager
SELECT * FROM Employees
WHERE ManagerId <> 5 OR ManagerId IS NULL;

-- PostgreSQL null-safe comparison
SELECT * FROM Employees
WHERE ManagerId IS DISTINCT FROM 5;`,
    output: "The null-safe query includes the CEO; the first query does not.",
    useCases: ["Optional foreign keys and end dates.", "Reports with missing values.", "Data migrations where NULL means \"not set\"."],
    mistakes: ["Using `= NULL` or `<> NULL`.", "Using `NOT IN` with a subquery that can return NULL.", "Assuming `SUM` returns 0 when all values are NULL; it returns NULL."],
    followUps: ["How does `COUNT(*)` differ from `COUNT(column)`?", "Why is `NOT IN` dangerous with NULLs?", "What does `COALESCE` do with more than two arguments?"],
    shortAnswer: "NULL is unknown, so equality with NULL yields unknown and never passes a `WHERE`. Use `IS NULL`, `COALESCE` and null-safe operators. Be careful with `NOT IN` when the list may contain NULL.",
    related: ['where-vs-having', 'inner-join-vs-left-join', 'sql-isolation-levels'],
    tags: ['null', 'three-valued-logic', 'debugging'],
  },
  {
    id: 'exists-vs-in',
    title: 'EXISTS vs IN: which is better for subquery filtering?',
    difficulty: 'Intermediate',
    type: 'Performance',
    category: 'sql',
    topic: 'optimization',
    summary: '`EXISTS` tests for the presence of a row and short-circuits; `IN` compares against a value list or subquery result and behaves badly with NULLs.',
    explanation: "`EXISTS (SELECT 1 FROM ...)` returns true as soon as one matching row is found. It correlates with the outer query and usually becomes a semi-join.\n\n`IN (SELECT ...)` compares a column to the subquery result. Most modern optimizers rewrite `IN` and `EXISTS` to the same plan when they are equivalent, but `NOT IN` with NULLs is not equivalent to `NOT EXISTS`.",
    why: "Semi-joins express intent and avoid duplicate rows. Understanding the NULL behaviour prevents the most common silent-empty-result bug in SQL.",
    internals: "Optimizers transform `IN` into a semi-join and may build a hash set for the subquery. `EXISTS` can stop at the first match, which helps with large correlated sets. `NOT IN` requires comparing against every value and returns unknown if any value is NULL.",
    example: "Find customers with at least one order over 10,000. `EXISTS` reads naturally and stops at the first match.",
    code: `-- Customers with a large order
SELECT c.*
FROM Customers c
WHERE EXISTS (
    SELECT 1 FROM Orders o
    WHERE o.CustomerId = c.Id AND o.Total > 10000
);

-- Equivalent, but NOT IN is unsafe if CustomerId can be NULL
SELECT * FROM Customers
WHERE Id NOT IN (SELECT CustomerId FROM Orders);`,
    output: "The EXISTS query returns each qualifying customer exactly once.",
    useCases: ["Existence checks before expensive joins.", "Anti-joins for missing relationships.", "Permission checks against a mapping table."],
    mistakes: ["Using `NOT IN` against a nullable column and getting zero rows.", "Assuming `IN` always performs worse; check the plan.", "Using `DISTINCT` with a join when `EXISTS` expresses the intent better."],
    followUps: ["How would you write an anti-join with `NOT EXISTS`?", "What is a semi-join in an execution plan?", "Why can `NOT IN` return no rows when the subquery returns NULL?"],
    shortAnswer: "`EXISTS` checks whether a matching row exists and short-circuits; `IN` compares values. Prefer `EXISTS`/`NOT EXISTS` for correlated existence checks, especially for negation, because `NOT IN` breaks when NULLs are involved.",
    related: ['inner-join-vs-left-join', 'null-handling-sql', 'sql-query-optimization'],
    tags: ['subqueries', 'performance', 'null'],
  },
  {
    id: 'clustered-vs-nonclustered-index',
    title: 'Clustered vs nonclustered index: what is the difference?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'sql',
    topic: 'indexes',
    summary: 'A clustered index defines the physical order of the table rows; a nonclustered index is a separate structure that points back to the rows.',
    explanation: "In SQL Server, a clustered index stores the table's data in its key order at the leaf level. There can be only one per table. A nonclustered index stores key values plus a row locator (the clustered key or a row id) and requires a lookup to fetch other columns.\n\nIn MySQL InnoDB, the primary key is the clustered index and secondary indexes store the primary key value. PostgreSQL uses heap tables and all indexes point to tuple ids, with an optional index-only scan when visibility allows.",
    why: "The clustered key determines physical layout and therefore range-scan efficiency. Secondary indexes trade storage and write cost for faster reads.",
    internals: "Both are B+ trees. A clustered index leaf contains the full row. A nonclustered index leaf contains the indexed columns and a locator. A lookup per matching row can turn a selective index scan into random I/O. A covering index includes all needed columns to avoid the lookup.",
    example: "Orders are usually clustered by `OrderId` and have a nonclustered index on `CustomerId` so customer history is fast.",
    code: `-- SQL Server
CREATE CLUSTERED INDEX IX_Orders_Id ON Orders(Id);
CREATE NONCLUSTERED INDEX IX_Orders_Customer
    ON Orders(CustomerId) INCLUDE (Total, CreatedAt);`,
    output: "Customer queries can be satisfied from the nonclustered index without touching the table.",
    useCases: ["Choosing a primary key that supports range queries.", "Adding covering indexes for reporting queries.", "Diagnosing key lookups in execution plans."],
    mistakes: ["Using a random GUID as a clustered key, causing page splits.", "Creating many overlapping indexes that slow writes.", "Assuming every index is used; unused indexes still cost maintenance."],
    followUps: ["Why can a random GUID clustered key hurt insert performance?", "What is a key lookup in a plan?", "How many clustered indexes can a table have?"],
    shortAnswer: "A clustered index is the table, ordered by its key; a nonclustered index is a separate B-tree with a pointer back to the row. Choose a narrow, increasing clustered key and use covering indexes to avoid lookups.",
    related: ['composite-index-leftmost-prefix', 'covering-index', 'sql-execution-plans'],
    tags: ['indexes', 'b-tree', 'performance'],
    ta: {
      title: 'Clustered vs nonclustered index வித்தியாசம்',
      summary: 'Clustered index table-ஐ physical-ஆ அந்த order-ல வைக்கும் (ஒன்னு தான் முடியும்). Nonclustered index தனி structure, row-க்கு pointer வைக்கும்.',
      shortAnswer: 'Clustered key physical order-ஐ decide பண்ணும்; nonclustered index lookup மூலம் row-ஐ அடையும். Covering index use பண்ணா lookup தவிர்க்கலாம்.',
    },
  },
  {
    id: 'composite-index-leftmost-prefix',
    title: 'How do composite indexes work, and what is the leftmost prefix rule?',
    difficulty: 'Advanced',
    type: 'Performance',
    category: 'sql',
    topic: 'indexes',
    summary: 'A composite index is sorted by its first column, then the second, and so on. It can only serve a query that filters on a leading prefix.',
    explanation: "An index on `(CustomerId, CreatedAt)` is ordered by customer, then by date within each customer. A query filtering only on `CreatedAt` cannot seek efficiently because dates are scattered across customers.\n\nThe index can serve `CustomerId`, or `CustomerId + CreatedAt`. It generally cannot serve `CreatedAt` alone, although some engines can use a skip scan in limited cases.",
    why: "Column order is the most consequential decision in composite index design. The wrong order produces an index that looks useful but is never chosen by the optimizer.",
    internals: "The B+ tree compares tuples lexicographically. A range predicate on a leading column limits the usefulness of later columns for seeking, though later columns can still be used for filtering within the index. Equality predicates on leading columns are ideal.",
    example: "For a customer order history page, index `(CustomerId, CreatedAt DESC)`. For an admin report by date across all customers, add `(CreatedAt)` separately.",
    code: `CREATE INDEX ix_orders_customer_date
    ON Orders(CustomerId, CreatedAt DESC);

-- Uses the index (leading column)
SELECT * FROM Orders WHERE CustomerId = 42;

-- Uses the index fully (equality + range)
SELECT * FROM Orders
WHERE CustomerId = 42 AND CreatedAt >= '2026-01-01';

-- Cannot seek this index efficiently
SELECT * FROM Orders WHERE CreatedAt >= '2026-01-01';`,
    output: "The first two queries seek; the third needs a different index or a scan.",
    useCases: ["Designing indexes for list pages with a fixed owner and a sort key.", "Multi-tenant tables filtered by tenant id.", "Time-series queries scoped to an entity."],
    mistakes: ["Putting the range column first and the equality column second.", "Creating `(a,b)` and `(a)` when the shorter index is redundant.", "Ignoring sort direction when the query orders descending."],
    followUps: ["Does column order matter for equality-only predicates?", "What is an index skip scan?", "When is a redundant prefix index worth keeping?"],
    shortAnswer: "A composite index is sorted by its columns in order. It can seek when the query filters on a leading prefix. Put equality columns first, then the range or sort column, and verify with the execution plan.",
    related: ['clustered-vs-nonclustered-index', 'covering-index', 'sql-query-optimization'],
    tags: ['indexes', 'composite', 'performance'],
  },
  {
    id: 'covering-index',
    title: 'What is a covering index and when does it help?',
    difficulty: 'Advanced',
    type: 'Performance',
    category: 'sql',
    topic: 'indexes',
    summary: 'A covering index contains every column a query needs, so the engine answers from the index without reading the table.',
    explanation: "When a query only references columns present in an index key or its included columns, the optimizer can perform an index-only scan. No key lookups or heap fetches are needed.\n\nIn SQL Server, `INCLUDE` adds non-key columns to the leaf level without affecting the sort order. In PostgreSQL, covering behaviour uses `INCLUDE` columns plus the visibility map; in MySQL, secondary indexes implicitly include the primary key.",
    why: "Random lookups dominate the cost of a selective index scan on a large table. Covering the query removes that I/O and can turn a slow report into a fast one.",
    internals: "Included columns are stored only at the leaf level, keeping the tree's search keys narrow. Wider indexes use more storage and slow down writes. PostgreSQL index-only scans still check the visibility map and may fall back to the heap for recently modified rows.",
    example: "An order list query selects `Id, Total, CreatedAt` filtered by `CustomerId`. A covering index on `(CustomerId) INCLUDE (Total, CreatedAt)` avoids table access.",
    code: `-- SQL Server
CREATE NONCLUSTERED INDEX ix_orders_cover
    ON Orders(CustomerId)
    INCLUDE (Total, CreatedAt);

SELECT Id, Total, CreatedAt
FROM Orders
WHERE CustomerId = 42
ORDER BY CreatedAt DESC;`,
    output: "The plan shows an index seek or scan with no key lookup.",
    useCases: ["Read-heavy reporting queries.", "Hot list endpoints with a fixed column set.", "Reducing I/O for paginated queries."],
    mistakes: ["Adding every column and effectively duplicating the table.", "Covering a query that returns most rows, where a scan is cheaper.", "Forgetting that included columns still increase write cost."],
    followUps: ["How do you confirm a covering index is used?", "What is the difference between a key column and an included column?", "Why might the optimizer ignore a covering index?"],
    shortAnswer: "A covering index includes all columns a query needs, allowing an index-only plan with no table lookups. Use `INCLUDE` for payload columns, keep the key narrow, and confirm the plan actually avoids lookups.",
    related: ['clustered-vs-nonclustered-index', 'composite-index-leftmost-prefix', 'sql-execution-plans'],
    tags: ['indexes', 'covering', 'performance'],
  },
  {
    id: 'stored-procedure-vs-function',
    title: 'Stored procedure vs function: what are the differences?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'sql',
    topic: 'stored-procedures',
    summary: 'Procedures perform actions and can manage transactions; functions return a value and can be used inside queries, with stricter rules.',
    explanation: "A stored procedure is a named block of SQL that can insert, update, delete, manage transactions and return multiple result sets through output parameters. It is invoked with `EXEC` or `CALL`.\n\nA function must return a value or a table and is usable in `SELECT`, `WHERE` and `JOIN`. Functions generally cannot modify data or manage transactions (with engine-specific exceptions).",
    why: "The distinction shapes where logic can live. Putting data changes in a function that is called per row can be disastrous for performance and is often prohibited.",
    internals: "Procedures are cached plans with parameter sniffing implications. Scalar functions can be evaluated per row and block parallelism in some engines. Inline table-valued functions usually inline into the query and perform well; multi-statement table functions often do not.",
    example: "A monthly statement generation job is a procedure: it writes rows and commits. A function converts a status code to a label and is used in reports.",
    code: `CREATE PROCEDURE CloseInvoice @InvoiceId INT
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Invoices SET Status = 'Closed' WHERE Id = @InvoiceId;
    INSERT INTO AuditLog(EntityId, Action) VALUES (@InvoiceId, 'Closed');
END;

CREATE FUNCTION dbo.StatusLabel(@Status INT)
RETURNS VARCHAR(20)
AS
BEGIN
    RETURN CASE @Status WHEN 1 THEN 'Open' WHEN 2 THEN 'Closed' ELSE 'Unknown' END;
END;`,
    output: "The procedure performs a transaction; the function can be used inside a SELECT.",
    useCases: ["Procedures for batch jobs and multi-step writes.", "Functions for reusable calculations in queries.", "Inline table functions for parameterised views."],
    mistakes: ["Calling a scalar function on millions of rows in a `WHERE` clause.", "Doing heavy business logic in the database without version control.", "Assuming procedures always perform better than parameterised SQL."],
    followUps: ["What is parameter sniffing?", "Why can scalar functions hurt performance?", "When would you prefer application code over a procedure?"],
    shortAnswer: "Procedures perform actions, can modify data and manage transactions, and are invoked with EXEC/CALL. Functions return values or tables and can be embedded in queries, but cannot generally change data. Prefer inline table functions for performance.",
    related: ['sql-transactions-acid', 'sql-query-optimization', 'sql-execution-plans'],
    tags: ['procedures', 'functions', 'sql'],
  },
  {
    id: 'sql-transactions-acid',
    title: 'Explain ACID and how transactions actually protect data.',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'sql',
    topic: 'transactions',
    summary: 'Atomicity, consistency, isolation and durability keep a group of statements all-or-nothing, valid, independent and persistent.',
    explanation: "**Atomicity**: either every statement in the transaction commits or none does. **Consistency**: the database moves from one valid state to another, enforcing constraints. **Isolation**: concurrent transactions do not see each other's uncommitted work, to the degree the isolation level allows. **Durability**: committed changes survive a crash.\n\nA transaction begins implicitly or with `BEGIN`, and ends with `COMMIT` or `ROLLBACK`. Keep transactions short to reduce locking and contention.",
    why: "Without transactions, a transfer that debits one account but fails to credit another corrupts data. ACID is the contract that makes multi-step changes safe.",
    internals: "Databases use a write-ahead log: changes are written to the log and flushed before commit is acknowledged. Rollback undoes uncommitted changes using undo information. Isolation is implemented with locks, MVCC snapshots, or both. Durability depends on `fsync` and log flushing, which is why commit latency is tied to disk.",
    example: "A money transfer: debit, credit and insert an audit row in one transaction. If the credit fails, the debit rolls back.",
    code: `BEGIN TRANSACTION;

UPDATE Accounts SET Balance = Balance - 500 WHERE Id = 1;
UPDATE Accounts SET Balance = Balance + 500 WHERE Id = 2;

-- Application checks both updates succeeded
COMMIT;
-- On error: ROLLBACK;`,
    output: "Both balances change together, or neither does.",
    useCases: ["Financial transfers.", "Order creation with inventory decrement.", "Multi-table imports."],
    mistakes: ["Holding a transaction open during an HTTP call or user think time.", "Catching an error and still committing.", "Assuming a rollback undoes external side effects such as emails."],
    followUps: ["How does a write-ahead log provide durability?", "Why should transactions be short?", "What is a savepoint?"],
    shortAnswer: "ACID means all-or-nothing execution, constraint-preserving state, isolation from concurrent work and durability after commit. Use transactions around related writes, keep them short, and remember external side effects are not rolled back.",
    related: ['sql-isolation-levels', 'sql-deadlocks', 'keyset-pagination'],
    tags: ['transactions', 'acid', 'durability'],
  },
  {
    id: 'sql-isolation-levels',
    title: 'Explain SQL isolation levels and the anomalies they prevent.',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'sql',
    topic: 'isolation',
    summary: 'Read Uncommitted, Read Committed, Repeatable Read and Serializable trade concurrency for protection against dirty reads, non-repeatable reads and phantoms.',
    explanation: "**Read Uncommitted** allows dirty reads of uncommitted data. **Read Committed** prevents dirty reads but allows a row to change between two reads. **Repeatable Read** keeps rows stable for the transaction but may allow phantoms. **Serializable** makes concurrent transactions behave as if they ran one after another.\n\nHigher isolation means more locking or more aborts. Most OLTP systems default to Read Committed; PostgreSQL's Repeatable Read is snapshot isolation, and Serializable uses predicate locking with serialization failures.",
    why: "Isolation is a trade-off between correctness under concurrency and throughput. Understanding anomalies lets you pick the weakest level that is actually safe for a given workflow.",
    internals: "SQL Server uses locking for Read Committed unless snapshot isolation is enabled. PostgreSQL uses MVCC: readers see a snapshot and never block writers. MySQL InnoDB defaults to Repeatable Read and uses next-key locks for some operations. Serializable implementations may abort transactions, so retry logic is required.",
    example: "Generating a sequential invoice number needs Serializable or an atomic sequence. A product listing page is fine with Read Committed.",
    code: `-- SQL Server
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
BEGIN TRANSACTION;
SELECT Balance FROM Accounts WHERE Id = 1;
-- The row cannot change until commit
COMMIT;

-- PostgreSQL: take an explicit snapshot
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT ...;
COMMIT;`,
    output: "The chosen level defines which concurrent changes are visible.",
    useCases: ["Financial calculations requiring stable reads.", "Reporting snapshots.", "High-contention counters and sequences."],
    mistakes: ["Assuming Repeatable Read prevents phantom rows.", "Using Serializable everywhere and causing aborts and deadlocks.", "Ignoring retry logic for serialization failures."],
    followUps: ["What is a phantom read?", "How does PostgreSQL implement Repeatable Read?", "Why does Serializable require retries?"],
    shortAnswer: "Read Uncommitted allows dirty reads; Read Committed prevents them; Repeatable Read stabilises rows; Serializable prevents phantoms and enforces serial equivalence. Use the lowest level that is correct and add retries where the engine can abort.",
    related: ['sql-transactions-acid', 'sql-deadlocks', 'pg-mvcc-vacuum'],
    tags: ['isolation', 'concurrency', 'transactions'],
    ta: {
      title: 'SQL isolation levels மற்றும் அவை தடுக்கும் anomalies',
      summary: 'Read Uncommitted, Read Committed, Repeatable Read, Serializable — concurrency-க்கும் correctness-க்கும் இடையிலான trade-off.',
      shortAnswer: 'Read Committed default-ஆ பெரும்பாலும் போதும். Stable reads தேவைப்பட்டா Repeatable Read. Phantom/race தடுக்கணும்னா Serializable, ஆனா retry logic வேணும்.',
    },
  },
  {
    id: 'sql-deadlocks',
    title: 'What causes a database deadlock and how do you prevent it?',
    difficulty: 'Advanced',
    type: 'Debugging',
    category: 'sql',
    topic: 'locks',
    summary: 'A deadlock occurs when two sessions each hold a lock the other needs. The database kills one. Prevent it with consistent ordering and short transactions.',
    explanation: "Session A locks row 1 and waits for row 2; session B locks row 2 and waits for row 1. Neither can proceed. The engine's deadlock detector chooses a victim, rolls back its transaction and returns an error.\n\nPrevention: access resources in a consistent order, keep transactions short, use appropriate indexes so the engine locks fewer rows, and retry the victim transaction with backoff.",
    why: "Deadlocks are inevitable in concurrent systems, but they should be rare. Frequent deadlocks indicate lock ordering problems or missing indexes causing broad locks.",
    internals: "SQL Server exposes deadlock graphs through extended events and `system_health`. PostgreSQL logs deadlock details and aborts after `deadlock_timeout`. InnoDB detects cycles in its lock wait graph. Row locks can escalate to page or table locks in some engines.",
    example: "Two batch jobs update the same two accounts in opposite orders. Sorting the account ids before updating prevents the cycle.",
    code: `-- Session 1
BEGIN;
UPDATE Accounts SET Balance = Balance - 10 WHERE Id = 1;
UPDATE Accounts SET Balance = Balance + 10 WHERE Id = 2;
COMMIT;

-- Session 2 (opposite order -> deadlock risk)
BEGIN;
UPDATE Accounts SET Balance = Balance + 10 WHERE Id = 2;
UPDATE Accounts SET Balance = Balance - 10 WHERE Id = 1;
COMMIT;`,
    output: "One session is chosen as the deadlock victim and must retry.",
    useCases: ["Concurrent balance transfers.", "Batch jobs updating shared rows.", "Inventory reservations."],
    mistakes: ["Retrying immediately without backoff, causing repeated collisions.", "Holding transactions open across network calls.", "Missing indexes that force scans and lock many rows."],
    followUps: ["How do you read a deadlock graph?", "What is lock escalation?", "How would you implement a retry policy?"],
    shortAnswer: "A deadlock is a cycle of sessions waiting on each other's locks. The database aborts one. Prevent it with consistent access order, short transactions, good indexes and retry logic with backoff.",
    related: ['sql-isolation-levels', 'sql-transactions-acid', 'mysql-repeatable-read-gap-locks'],
    tags: ['deadlocks', 'locks', 'concurrency'],
  },
  {
    id: 'sql-query-optimization',
    title: 'How do you approach a slow SQL query?',
    difficulty: 'Advanced',
    type: 'Performance',
    category: 'sql',
    topic: 'optimization',
    summary: 'Measure first, read the plan, then fix the cause: missing or unused indexes, non-sargable predicates, bad estimates, or excessive data movement.',
    explanation: "Start by capturing the actual query and its plan with real parameters. Compare estimated and actual row counts. Look for scans where seeks are expected, key lookups, spills to tempdb, and nested loops over large inputs.\n\nCommon fixes: add a covering index, rewrite non-sargable predicates (`WHERE YEAR(CreatedAt) = 2026` becomes a range), avoid `SELECT *`, remove unnecessary `DISTINCT`, and update statistics. Sometimes the best fix is to change the query shape or cache the result.",
    why: "Guessing leads to random indexes that slow writes without helping reads. The plan shows where the time actually goes.",
    internals: "The optimizer is cost-based and uses statistics to estimate cardinality. It can choose a bad plan due to stale statistics, parameter sniffing or skewed data. Sargable predicates allow index seeks. Functions on indexed columns usually prevent seeks.",
    example: "A report filters by month using `MONTH(CreatedAt) = 3`, forcing a scan. Rewriting as a date range enables an index seek.",
    code: `-- Non-sargable: scans the index
SELECT * FROM Orders WHERE YEAR(CreatedAt) = 2026;

-- Sargable: can seek
SELECT Id, Total FROM Orders
WHERE CreatedAt >= '2026-01-01'
  AND CreatedAt <  '2027-01-01';

-- Check estimates vs actuals (PostgreSQL)
EXPLAIN (ANALYZE, BUFFERS)
SELECT ...;`,
    output: "The range predicate uses an index seek and reads far fewer pages.",
    useCases: ["Production slow-query triage.", "Reporting queries that time out.", "API endpoints with p95 regressions."],
    mistakes: ["Adding indexes without checking the plan.", "Using `SELECT *` in production queries.", "Forcing an index hint instead of fixing statistics or query shape."],
    followUps: ["What does sargable mean?", "How do stale statistics produce a bad plan?", "When would you use a query hint?"],
    shortAnswer: "Capture the actual plan, compare estimated and actual rows, and look for scans, lookups and spills. Fix the cause with sargable predicates, proper indexes, fresh statistics or a simpler query. Measure again after each change.",
    related: ['sql-execution-plans', 'composite-index-leftmost-prefix', 'covering-index'],
    tags: ['optimization', 'performance', 'plans'],
  },
  {
    id: 'sql-execution-plans',
    title: 'How do you read an execution plan?',
    difficulty: 'Advanced',
    type: 'Performance',
    category: 'sql',
    topic: 'execution-plans',
    summary: 'Read plans right to left: data access, joins, aggregations, sorts. Focus on operators with high actual cost, row estimate errors and repeated scans.',
    explanation: "An execution plan is a tree of physical operators. Data flows from the leaves (table or index access) up to the root (the result). Each operator shows estimated cost and, with actual plans, actual rows and time.\n\nLook for table scans on large tables, key lookups repeated many times, nested loops with large outer inputs, sorts that spill, and large gaps between estimated and actual rows. The percentage cost is an estimate; actual time and reads matter more.",
    why: "Plans reveal why a query is slow: wrong join order, missing index, bad cardinality estimate or an unnecessary sort. Without a plan you are guessing.",
    internals: "SQL Server has estimated and actual plans; actual plans include runtime row counts and warnings. PostgreSQL's `EXPLAIN ANALYZE` runs the query and reports actual time and loops. MySQL's `EXPLAIN ANALYZE` provides tree output in 8.0.18+. Plans depend on statistics, parameters and schema, so a plan for one parameter may differ for another.",
    example: "A nested loop joins 10 rows to a table with 5 million rows, doing 10 index seeks. If the outer estimate is wrong and becomes 500,000 rows, the same plan becomes catastrophic.",
    code: `EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)
SELECT c.Name, COUNT(o.Id)
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id
GROUP BY c.Name
ORDER BY COUNT(o.Id) DESC
LIMIT 20;`,
    output: "Shows scan/join methods, actual rows, loops, buffers and execution time per node.",
    useCases: ["Diagnosing a query that regressed after a deploy.", "Validating an index change.", "Understanding parameter-sensitive plans."],
    mistakes: ["Reading only the estimated cost percentages.", "Ignoring the number of loops in actual plans.", "Tuning on a tiny test table with different statistics."],
    followUps: ["What is a key lookup and why is it expensive?", "How do row estimate errors cause bad plans?", "What does `BUFFERS` tell you in PostgreSQL?"],
    shortAnswer: "Read the plan from the data-access leaves upward. Find the operators with the highest actual time or reads, check estimated versus actual rows, and look for scans, lookups, spills and repeated loops. Fix the biggest discrepancy first.",
    related: ['sql-query-optimization', 'clustered-vs-nonclustered-index', 'pg-explain-analyze'],
    tags: ['execution-plans', 'performance', 'debugging'],
  },
  {
    id: 'keyset-pagination',
    title: 'Why is OFFSET pagination slow, and how does keyset pagination fix it?',
    difficulty: 'Advanced',
    type: 'Performance',
    category: 'sql',
    topic: 'optimization',
    summary: '`OFFSET n` makes the database read and discard n rows. Keyset pagination seeks directly to the last seen key, keeping page cost constant.',
    explanation: "`LIMIT 20 OFFSET 100000` still has to locate and skip 100,000 rows. The cost grows with the page number, and concurrent inserts can shift rows between pages, causing duplicates or missing items.\n\nKeyset pagination uses the last row's sort key as a cursor: `WHERE (CreatedAt, Id) < (@lastCreatedAt, @lastId) ORDER BY CreatedAt DESC, Id DESC LIMIT 20`. With a matching index, each page is an index seek.",
    why: "Large offsets are a common cause of slow infinite-scroll endpoints. Keyset pagination provides stable, constant-time pages and avoids duplicates.",
    internals: "Row-value comparison `(a,b) < (x,y)` is supported by PostgreSQL and MySQL and maps well to a composite index. SQL Server can use an equivalent predicate. The sort key must be unique or include a tiebreaker such as the primary key. Backward navigation requires reversing the comparison and order.",
    example: "An activity feed ordered by `CreatedAt DESC, Id DESC` uses the last item's values as the cursor for the next request.",
    code: `-- Slow at depth
SELECT Id, CreatedAt, Title
FROM Posts
ORDER BY CreatedAt DESC, Id DESC
LIMIT 20 OFFSET 100000;

-- Keyset: constant cost per page
SELECT Id, CreatedAt, Title
FROM Posts
WHERE (CreatedAt, Id) < ('2026-05-01 10:00:00', 91823)
ORDER BY CreatedAt DESC, Id DESC
LIMIT 20;`,
    output: "The keyset query seeks into the index instead of scanning and discarding rows.",
    useCases: ["Infinite scroll feeds.", "Large admin tables.", "APIs with stable cursor pagination."],
    mistakes: ["Forgetting a unique tiebreaker, causing skipped or repeated rows.", "Using keyset pagination where users need random page jumps.", "Not indexing the exact sort key."],
    followUps: ["How do you paginate backwards with a cursor?", "What happens if a row is deleted between pages?", "When is offset pagination acceptable?"],
    shortAnswer: "OFFSET scans and discards rows, so deep pages get slower and can shift under concurrent writes. Keyset pagination filters on the last seen sort key with a matching composite index, giving constant-cost, stable pages.",
    related: ['composite-index-leftmost-prefix', 'sql-query-optimization', 'sd-design-url-shortener'],
    tags: ['pagination', 'performance', 'indexes'],
  },
  {
    id: 'window-functions',
    title: 'How do window functions differ from GROUP BY?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'sql',
    topic: 'sql-fundamentals',
    summary: '`GROUP BY` collapses rows into one per group; window functions compute across related rows while keeping every row.',
    explanation: "`GROUP BY` reduces the result set: one output row per group. Window functions such as `ROW_NUMBER`, `RANK`, `SUM() OVER` and `LAG` calculate over a partition without collapsing rows.\n\nA window has a `PARTITION BY`, an `ORDER BY` and optionally a frame. This makes ranking, running totals, moving averages and previous/next comparisons concise.",
    why: "Before window functions, these calculations required self-joins or correlated subqueries. Windows express them declaratively and often let the optimizer do a single sort.",
    internals: "The engine sorts by partition and order keys, then evaluates the window. Multiple windows with the same specification can share a sort. `ROW_NUMBER` is deterministic only with a unique ordering. `RANK` leaves gaps after ties; `DENSE_RANK` does not.",
    example: "Top three orders per customer: rank orders within each customer partition and filter rank ≤ 3, keeping all order rows.",
    code: `WITH Ranked AS (
    SELECT o.*,
           ROW_NUMBER() OVER (
               PARTITION BY CustomerId
               ORDER BY Total DESC
           ) AS rn
    FROM Orders o
)
SELECT CustomerId, Id, Total
FROM Ranked
WHERE rn <= 3;`,
    output: "Up to three highest-value orders for each customer.",
    useCases: ["Top-N per group.", "Running totals and moving averages.", "Comparing a row with the previous one using `LAG`."],
    mistakes: ["Filtering on a window alias in the same `SELECT` instead of a CTE.", "Using `RANK` when unique row numbers are required.", "Ignoring the default frame for aggregate windows."],
    followUps: ["What is the difference between `RANK` and `DENSE_RANK`?", "How does the frame clause affect a running total?", "Can you use a window function in a `WHERE` clause?"],
    shortAnswer: "`GROUP BY` collapses rows into groups. Window functions compute over a partition while preserving each row, which makes ranking, running totals and row-to-row comparisons simple. Filter window results in an outer query or CTE.",
    related: ['where-vs-having', 'sql-query-optimization', 'keyset-pagination'],
    tags: ['window-functions', 'analytics', 'sql'],
  },
]
