import type { Question } from '../types'

export const backendQuestions: Question[] = [
  {
    id: 'rest-idempotency',
    title: 'Which HTTP methods are idempotent, and how do you make POST retries safe?',
    difficulty: 'Intermediate',
    type: 'Architecture',
    category: 'backend',
    topic: 'rest',
    summary: 'GET, PUT, PATCH and DELETE should be idempotent; POST is not. Use an idempotency key to make payment and order creation safe to retry.',
    explanation: "Idempotency means repeating the same request has the same effect as sending it once. `GET`, `HEAD`, `PUT` and `DELETE` are defined as idempotent. `POST` is not: two identical requests can create two orders.\n\nClients retry on timeouts, and networks duplicate requests. For non-idempotent operations, the client sends an `Idempotency-Key` header. The server stores the key with the response and returns the stored result for repeats.",
    why: "At-least-once delivery and automatic retries are unavoidable in distributed systems. Without idempotency, a network timeout after a successful charge leads to double charging.",
    internals: "The idempotency record must be written atomically with the business operation, usually in the same transaction. Keys should expire after a sensible window. Concurrent requests with the same key need locking or a unique constraint so only one executes. Store a hash of the request body to detect key reuse with different payloads.",
    example: "Stripe's API requires an `Idempotency-Key` for POST requests that create charges. Reusing the key returns the original response.",
    code: `POST /api/payments
Idempotency-Key: 9f1c2b7e-...
Content-Type: application/json

{ "orderId": "ord_123", "amount": 49900 }

-- Server, inside one transaction:
INSERT INTO idempotency_keys (key, request_hash, status)
VALUES (@key, @hash, 'in_progress');
-- run payment, store response, commit`,
    output: "A retried request returns the original payment instead of charging twice.",
    useCases: ["Payments and refunds.", "Order creation.", "Webhook processing and external API calls."],
    mistakes: ["Making POST idempotent by ignoring the body, which hides real intent.", "Storing the key outside the business transaction, leaving a crash window.", "Never expiring keys and growing the table forever."],
    followUps: ["Is PATCH always idempotent?", "How do you handle two concurrent requests with the same key?", "Where should the idempotency record live?"],
    shortAnswer: "GET, PUT, PATCH and DELETE are idempotent by contract; POST is not. For unsafe operations, accept an idempotency key, persist it atomically with the operation, and return the stored response on retries.",
    related: ['http-status-codes', 'concurrency-races', 'sd-idempotency-distributed'],
    tags: ['rest', 'idempotency', 'reliability'],
    ta: {
      title: 'எந்த HTTP methods idempotent, POST retry-ஐ safe ஆக்குவது எப்படி?',
      summary: 'GET, PUT, PATCH, DELETE idempotent; POST இல்ல. Payment/order creation-க்கு Idempotency-Key use பண்ணணும்.',
      shortAnswer: 'Client ஒரு key அனுப்பும், server அதை business transaction-கூட atomically save பண்ணி response-ஐ return பண்ணும். Retry வந்தா அதே response திரும்பும், double charge ஆகாது.',
    },
  },
  {
    id: 'http-status-codes',
    title: 'Which HTTP status codes should a REST API actually use?',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'backend',
    topic: 'http',
    summary: 'Use 2xx for success, 4xx for client mistakes, 5xx for server failures. Be precise: 201, 204, 400, 401, 403, 404, 409, 422, 429 and 503 each mean something specific.',
    explanation: "`200 OK` is a normal successful read or update. `201 Created` should include a `Location` header. `204 No Content` is for success with no body, such as a delete.\n\nOn the client side: `400` for malformed syntax, `401` for missing or invalid authentication, `403` for authenticated but not allowed, `404` for a missing resource, `409` for a state conflict, `422` for semantically invalid input, `429` for rate limiting. `500` is an unexpected server error; `503` means temporarily unavailable, often with `Retry-After`.",
    why: "Status codes are the API's machine-readable contract. Clients, gateways and monitoring rely on them to retry, cache, alert and show the right message.",
    internals: "Gateways and CDNs treat 5xx differently from 4xx, and some retry idempotent requests on 502/503. Caches generally store 200, 203, 204, 206, 300, 301, 404, 405, 410, 414 and 501 by default. `401` responses should include `WWW-Authenticate`.",
    example: "Creating a user returns `201` with a `Location: /users/42`. Posting a duplicate email returns `409`. Validation failure returns `422` with field errors.",
    code: `POST /api/users        -> 201 Created + Location
GET  /api/users/42     -> 200 OK | 404 Not Found
DELETE /api/users/42   -> 204 No Content
POST /api/login        -> 401 Unauthorized on bad credentials
POST /api/orders       -> 409 Conflict (out of stock)
GET  /api/reports      -> 429 Too Many Requests + Retry-After
GET  /health           -> 503 Service Unavailable during startup`,
    output: "Clients can distinguish success, auth failure, validation failure and server faults without parsing bodies.",
    useCases: ["API design and documentation.", "Client retry and error handling.", "Monitoring and alerting on 5xx rates."],
    mistakes: ["Returning 200 with `{ success: false }` for every error.", "Using 401 when the user is authenticated but lacks permission (use 403).", "Returning 500 for validation errors."],
    followUps: ["When should you use 422 instead of 400?", "What does 409 mean in a REST API?", "Which status codes are cacheable by default?"],
    shortAnswer: "Use 2xx for success, 4xx for client errors and 5xx for server errors. Be specific: 201 for creation, 204 for no content, 400/422 for bad input, 401/403 for auth, 404 for missing, 409 for conflicts, 429 for limits, 503 for temporary outages.",
    related: ['rest-idempotency', 'http-caching', 'middleware-pipeline'],
    tags: ['http', 'rest', 'api-design'],
  },
  {
    id: 'http-caching',
    title: 'How do HTTP caching headers work, and how do you use ETag and Cache-Control?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'backend',
    topic: 'http',
    summary: '`Cache-Control` sets freshness and revalidation rules; `ETag`/`Last-Modified` enable conditional requests that save bandwidth.',
    explanation: "`Cache-Control: max-age=60, public` lets shared caches reuse a response for 60 seconds. `no-store` forbids storing it; `no-cache` allows storing but requires revalidation every time; `private` limits caching to the browser.\n\nAn `ETag` is a validator for a specific representation. The client sends `If-None-Match`; the server replies `304 Not Modified` with no body if unchanged. `Last-Modified` with `If-Modified-Since` is the time-based equivalent.",
    why: "Caching reduces latency, bandwidth and origin load. Correct directives also prevent leaking private data through shared caches.",
    internals: "Freshness is calculated from `max-age` and `Age`. `stale-while-revalidate` lets a cache serve stale content while refreshing in the background. `Vary` tells caches which request headers affect the response, commonly `Accept-Encoding` and `Authorization`. CDNs respect these headers but may have their own rules.",
    example: "A public product catalogue is cached for 5 minutes with `s-maxage=300`; a user's profile uses `private, no-cache` and an ETag for revalidation.",
    code: `Cache-Control: public, max-age=60, s-maxage=300
ETag: "v42-abc123"

GET /api/products/42
If-None-Match: "v42-abc123"

HTTP/1.1 304 Not Modified
ETag: "v42-abc123"`,
    output: "The browser reuses its copy or revalidates cheaply instead of downloading the body again.",
    useCases: ["Static assets with content hashes.", "Public catalogue and content APIs.", "Authenticated responses that must not be cached publicly."],
    mistakes: ["Marking authenticated responses `public`.", "Using `no-cache` when `no-store` is intended.", "Forgetting `Vary` when content negotiation changes the response."],
    followUps: ["What is the difference between `no-cache` and `no-store`?", "How do CDNs handle `s-maxage`?", "Why do hashed asset filenames allow long max-age?"],
    shortAnswer: "`Cache-Control` controls who may cache and for how long; ETag and Last-Modified enable 304 revalidation. Use long max-age with hashed assets, private caching for user data, and `Vary` when the response depends on request headers.",
    related: ['http-status-codes', 'sd-cache-invalidation', 'caching-strategies'],
    tags: ['http', 'caching', 'performance'],
  },
  {
    id: 'microservices-vs-monolith',
    title: 'Microservices vs monolith: how do you decide?',
    difficulty: 'Intermediate',
    type: 'Architecture',
    category: 'backend',
    topic: 'microservices',
    summary: 'Start with a modular monolith unless independent scaling, deployment or team autonomy clearly justify distributed complexity.',
    explanation: "A monolith deploys as one unit with in-process calls and a single database. It is simple to develop, test, deploy and debug. A modular monolith enforces boundaries internally without network hops.\n\nMicroservices split the system into independently deployable services with their own data. This enables independent scaling and team ownership, at the cost of distributed transactions, network failures, observability, versioning and operational overhead.",
    why: "Microservices solve organisational and scaling problems, not code cleanliness. Adopting them early often produces a distributed monolith with all the downsides and none of the benefits.",
    internals: "Service boundaries should follow business capabilities and bounded contexts. Each service owns its data; cross-service consistency needs sagas or events. Synchronous call chains multiply latency and failure probability. A service mesh or API gateway handles cross-cutting concerns.",
    example: "A 10-person startup building an MVP is far better served by a modular monolith. A large organisation with independent teams and very different scaling profiles may split checkout, search and notifications.",
    code: `Modular monolith:
  OrdersModule -> IInventoryService (in-process)
  OrdersModule -> IPaymentGateway (in-process)

Microservices:
  Orders --HTTP--> Inventory
  Orders --event--> Payments
  Orders --event--> Notifications
  Each service owns its database.`,
    output: "The monolith avoids network failure modes; services trade simplicity for independent deployment.",
    useCases: ["Architecture decisions for new products.", "Splitting a growing monolith.", "Organising multiple teams."],
    mistakes: ["Splitting by technical layer (controllers service, data service) instead of business capability.", "Sharing one database across services.", "Adopting microservices without tracing, logging and deployment automation."],
    followUps: ["What is a bounded context?", "How do you split a monolith safely?", "What is a distributed monolith?"],
    shortAnswer: "Prefer a modular monolith until independent scaling, deployment cadence or team autonomy justify distribution. Split along business capabilities, give each service its own data, and invest in observability before splitting.",
    related: ['saga-pattern', 'sd-message-queue-decoupling', 'repository-pattern'],
    tags: ['microservices', 'architecture', 'trade-offs'],
  },
  {
    id: 'saga-pattern',
    title: 'How does the saga pattern handle distributed transactions?',
    difficulty: 'Expert',
    type: 'Architecture',
    category: 'backend',
    topic: 'microservices',
    summary: 'A saga coordinates local transactions across services with compensating actions when a later step fails. It replaces distributed locks with eventual consistency.',
    explanation: "In a microservices system, one business operation may span several services and databases. A single ACID transaction cannot span them without tight coupling.\n\nA saga is a sequence of local transactions. Each step publishes an event or command. If a step fails, the saga runs compensating actions for the completed steps: cancel the reservation, refund the payment, release the stock. Choreography uses events; orchestration uses a central coordinator.",
    why: "Two-phase commit is brittle and blocking across services. Sagas provide a practical way to maintain business consistency with independent services.",
    internals: "Sagas need idempotent steps, durable state, timeouts and retries. Compensations are semantic, not true rollbacks: an email cannot be unsent. Orchestrators must persist state to survive restarts. Exactly-once delivery is usually approximated with at-least-once plus deduplication.",
    example: "An order saga: reserve inventory, charge payment, create shipment. If shipment creation fails, refund the payment and release the inventory.",
    code: `Order saga (orchestrated)
1. CreateOrder            -> order: PENDING
2. ReserveInventory       -> inventory: RESERVED
3. ChargePayment          -> payment: CAPTURED
4. CreateShipment         -> fails

Compensate:
4. ReleaseInventory       (if reserved)
5. RefundPayment
6. CancelOrder            -> order: CANCELLED`,
    output: "The order ends cancelled with no money or stock left reserved.",
    useCases: ["E-commerce checkout.", "Travel booking across providers.", "Multi-step onboarding and provisioning."],
    mistakes: ["Assuming a compensation is a database rollback.", "Forgetting idempotency for retried steps and compensations.", "Using synchronous call chains instead of durable events."],
    followUps: ["Choreography vs orchestration: which do you choose?", "How do you handle a compensation that fails?", "How does the outbox pattern help?"],
    shortAnswer: "A saga breaks a distributed transaction into local transactions with compensating actions on failure. It provides eventual consistency without distributed locks. Steps and compensations must be idempotent and durable.",
    related: ['microservices-vs-monolith', 'sd-idempotency-distributed', 'rabbitmq-exchanges-acks'],
    tags: ['saga', 'distributed-transactions', 'microservices'],
  },
  {
    id: 'caching-strategies',
    title: 'Explain cache-aside, write-through and write-behind caching.',
    difficulty: 'Intermediate',
    type: 'Architecture',
    category: 'backend',
    topic: 'caching',
    summary: 'Cache-aside loads on demand; write-through updates cache and database together; write-behind writes to the cache first and flushes later.',
    explanation: "**Cache-aside**: the app reads the cache, and on a miss loads from the database and populates the cache. It is simple and resilient but allows stale data and thundering herds.\n\n**Write-through**: every write goes to the cache and the database synchronously. Reads stay fresh, but writes are slower and the cache holds data that may never be read.\n\n**Write-behind**: writes go to the cache and are flushed asynchronously. Very fast writes, but a crash can lose data.",
    why: "Caching is the highest-leverage performance tool and the easiest source of correctness bugs. The strategy determines consistency, latency and failure behaviour.",
    internals: "Cache-aside usually sets a TTL and invalidates on write. Deleting the key after a database update is safer than updating the cache. TTL jitter avoids synchronized expiry. Redis is single-threaded per command path, so hot keys can saturate a shard. Cache stampedes need locking or stale-while-revalidate.",
    example: "A product page uses cache-aside with a 5-minute TTL and deletes the key when the product is updated. A session store may use write-through.",
    code: `async function getProduct(id) {
  const key = \`product:\${id}\`;
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);

  const product = await db.products.findById(id);
  if (product) {
    await redis.set(key, JSON.stringify(product), 'EX', 300);
  }
  return product;
}

async function updateProduct(id, patch) {
  const product = await db.products.update(id, patch);
  await redis.del(\`product:\${id}\`);   // invalidate, do not overwrite
  return product;
}`,
    output: "Reads are served from Redis; updates remove the stale entry.",
    useCases: ["Read-heavy product catalogues.", "Session and permission caches.", "Expensive computed dashboards."],
    mistakes: ["Updating the cache and database non-atomically and leaving stale data.", "No TTL, so stale entries live forever.", "Caching per-user data in a shared key without the user id."],
    followUps: ["How do you prevent a cache stampede?", "Why is deleting a cache key often better than updating it?", "What is a hot key and how do you mitigate it?"],
    shortAnswer: "Cache-aside loads on demand and is the default. Write-through keeps cache and database in sync at write time. Write-behind is fast but risks data loss. Always set TTLs, invalidate on writes and plan for stampedes.",
    related: ['http-caching', 'sd-cache-invalidation', 'concurrency-races'],
    tags: ['caching', 'redis', 'architecture'],
    ta: {
      title: 'Cache-aside, write-through, write-behind — வித்தியாசம் என்ன?',
      summary: 'Cache-aside = miss ஆனா DB-ல இருந்து load பண்ணி cache-ல வைக்கும். Write-through = cache + DB ரெண்டுலயும் எழுதும். Write-behind = cache-ல எழுதி பிறகு async-ஆ DB-க்கு போகும்.',
      shortAnswer: 'பொதுவா cache-aside + TTL + write-ல key delete தான் safe. Stampede-க்கு lock அல்லது stale-while-revalidate use பண்ணுங்க.',
    },
  },
  {
    id: 'rabbitmq-exchanges-acks',
    title: 'How do RabbitMQ exchanges, queues and acknowledgements work?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'backend',
    topic: 'messaging',
    summary: 'Producers publish to exchanges, bindings route messages to queues, and consumers acknowledge delivery. Unacked messages are redelivered after a disconnect.',
    explanation: "A producer never publishes directly to a queue. It publishes to an exchange with a routing key. Bindings decide which queues receive the message. Direct exchanges match the routing key exactly; topic exchanges match patterns; fanout exchanges broadcast to all bound queues.\n\nConsumers acknowledge messages manually after processing. If the connection drops before an ack, RabbitMQ requeues the message. A dead-letter exchange captures rejected or expired messages.",
    why: "This decoupling lets producers and consumers scale and fail independently. Acknowledgements provide at-least-once delivery, which requires idempotent consumers.",
    internals: "Messages are held in queues until consumed. `basic.qos` (prefetch) limits unacked messages per consumer. Durable queues and persistent messages survive a broker restart, but there is still a small window before fsync. Publisher confirms tell the producer the broker accepted the message. Quorum queues use Raft for replication.",
    example: "An order service publishes `order.created` to a topic exchange. The email queue binds `order.*` and the inventory queue binds `order.created`.",
    code: `// Publish
channel.publish('orders', 'order.created', Buffer.from(payload), {
  persistent: true,
});

// Consume with manual ack and prefetch
await channel.prefetch(20);
channel.consume('email.send', async (msg) => {
  try {
    await sendEmail(JSON.parse(msg.content.toString()));
    channel.ack(msg);
  } catch (err) {
    channel.nack(msg, false, false); // route to DLX
  }
});`,
    output: "The message is routed to bound queues and only removed after a successful ack.",
    useCases: ["Order and payment event fan-out.", "Background email and report jobs.", "Decoupling services during traffic spikes."],
    mistakes: ["Acknowledging before processing, losing messages on failure.", "No prefetch limit, overwhelming a consumer.", "Assuming exactly-once delivery; design idempotent consumers."],
    followUps: ["What is a dead-letter exchange?", "How do publisher confirms differ from consumer acks?", "When would you use Kafka instead of RabbitMQ?"],
    shortAnswer: "Producers publish to exchanges, bindings route to queues, and consumers ack after processing. Unacked messages are redelivered, giving at-least-once delivery. Use durable queues, publisher confirms, prefetch limits and idempotent handlers.",
    related: ['saga-pattern', 'sd-message-queue-decoupling', 'concurrency-races'],
    tags: ['rabbitmq', 'messaging', 'delivery'],
  },
  {
    id: 'concurrency-races',
    title: 'How do you prevent race conditions when two requests update the same row?',
    difficulty: 'Advanced',
    type: 'Scenario',
    category: 'backend',
    topic: 'concurrency',
    summary: 'Use atomic updates, optimistic concurrency with a version column, or pessimistic locks. Never read-modify-write without protection.',
    explanation: "A lost update happens when two requests read the same value, both modify it and the last write wins. Example: two withdrawals both read a balance of 100 and both write 50.\n\nFixes: perform the update atomically in SQL (`SET balance = balance - 50 WHERE balance >= 50`), use optimistic concurrency with a `version` column and retry on conflict, or take a row lock with `SELECT ... FOR UPDATE` for longer critical sections.",
    why: "Concurrency bugs are invisible in single-user tests and appear under load. Correctness must be enforced by the database or a lock, not by application timing.",
    internals: "Databases provide atomic statements and row locks. Optimistic concurrency checks the version in the `WHERE` clause and treats zero affected rows as a conflict. Pessimistic locks hold until commit and can reduce throughput or deadlock. In-memory locks only work within one process; distributed locks need a lease and fencing token.",
    example: "An inventory decrement uses `UPDATE stock SET qty = qty - 1 WHERE sku = ? AND qty > 0` and checks the affected row count.",
    code: `-- Atomic conditional update
UPDATE stock
SET qty = qty - 1
WHERE sku = 'SKU-1' AND qty > 0;

-- Optimistic concurrency
UPDATE accounts
SET balance = @newBalance, version = version + 1
WHERE id = @id AND version = @expectedVersion;
-- 0 rows affected => conflict, retry

-- Pessimistic lock
SELECT * FROM accounts WHERE id = @id FOR UPDATE;`,
    output: "Only one conflicting update succeeds; the other retries or reports a conflict.",
    useCases: ["Inventory and ticket booking.", "Wallet and balance updates.", "Concurrent document editing."],
    mistakes: ["Reading, modifying in application code and writing back without a version check.", "Using `lock` in one process for a multi-instance deployment.", "Holding a row lock while calling an external service."],
    followUps: ["What is a lost update?", "How do you implement retry with optimistic concurrency?", "What is a fencing token in distributed locking?"],
    shortAnswer: "Protect shared updates with an atomic SQL statement, a version column for optimistic concurrency, or a row lock for pessimistic control. Check affected rows and retry conflicts. In-memory locks do not work across instances.",
    related: ['rest-idempotency', 'sql-deadlocks', 'sd-idempotency-distributed'],
    tags: ['concurrency', 'locks', 'consistency'],
  },
]
