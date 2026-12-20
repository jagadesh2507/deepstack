import type { Question } from '../types'

export const systemDesignQuestions: Question[] = [
  {
    id: 'sd-design-url-shortener',
    title: 'Design a URL shortener such as bit.ly.',
    difficulty: 'Advanced',
    type: 'Architecture',
    category: 'system-design',
    topic: 'sd-fundamentals',
    summary: 'Clarify scale, generate short unique keys, store the mapping, redirect with a 301/302, and cache hot links. The hard parts are key generation and read scale.',
    explanation: "Requirements: create a short link from a long URL, redirect visitors, support custom aliases and expiry, and survive high read traffic. Start with estimates: if 100 million new links per year and a 100:1 read ratio, reads dominate.\n\nThe write path validates the URL, generates a unique key, stores `key → url` with metadata, and returns the short URL. The read path looks up the key, records analytics asynchronously, and returns a redirect.",
    why: "It is a compact exercise in hashing, ID generation, caching, storage choice and redirect semantics. The same patterns appear in many read-heavy systems.",
    internals: "Key generation options: a counter encoded in base62 (compact, predictable), a random 7-character base62 string with collision retry, or a hash truncated with collision handling. Store mappings in a KV store or a relational table with a unique index on the key. Cache hot keys in Redis with a TTL. Use 301 for permanent links (browser caches) and 302 if analytics must see every click.",
    example: "A base62 encoding of a 64-bit counter gives short, unique keys. A distributed counter or Snowflake-style ID avoids a single point of failure.",
    code: `POST /api/links
{ "url": "https://example.com/a/very/long/path" }

201 Created
{ "short": "https://sho.rt/1aZ9kQ2" }

GET /1aZ9kQ2
302 Found
Location: https://example.com/a/very/long/path`,
    output: "The short key maps to the original URL and redirects the client.",
    useCases: ["Marketing links and QR codes.", "Analytics on click traffic.", "SMS-friendly links."],
    mistakes: ["Ignoring key collisions with random generation.", "Making redirects synchronous with analytics writes.", "Using a relational auto-increment id directly, which is enumerable."],
    followUps: ["How do you support custom aliases?", "How would you handle link expiry at scale?", "301 vs 302: which do you choose and why?"],
    shortAnswer: "Generate a unique base62 key, store the mapping with a unique index, cache hot links and redirect. Reads vastly outnumber writes, so optimise lookup and caching. Handle collisions, expiry and analytics asynchronously.",
    related: ['sd-cache-invalidation', 'keyset-pagination', 'sd-consistent-hashing'],
    tags: ['system-design', 'url-shortener', 'caching'],
    ta: {
      title: 'bit.ly மாதிரி URL shortener design பண்ணுங்க',
      summary: 'Long URL-க்கு unique base62 key generate பண்ணி store பண்ணணும், redirect-ல original URL-க்கு போகணும். Reads ரொம்ப அதிகம்.',
      shortAnswer: 'Write path-ல key generate + unique index, read path-ல Redis cache + 301/302 redirect. Analytics-ஐ async-ஆ போடணும். Collision, expiry handle பண்ணணும்.',
    },
  },
  {
    id: 'sd-rate-limiter',
    title: 'Design a distributed rate limiter.',
    difficulty: 'Advanced',
    type: 'Architecture',
    category: 'system-design',
    topic: 'sd-scalability',
    summary: 'Count requests per identity in a shared store using a token bucket or sliding window, return 429 with retry hints, and fail open or closed deliberately.',
    explanation: "A rate limiter protects services from abuse and overload. Identify the subject (user, API key, IP), the limit (for example 100 requests per minute) and the scope (global or per endpoint).\n\nToken bucket allows bursts up to a capacity and refills at a steady rate. Sliding window counters approximate the same idea. The counter must be shared across instances, typically in Redis, using atomic Lua scripts.",
    why: "Without a shared limiter, each instance allows its own quota and the effective limit multiplies by the instance count. Rate limiting is also a product feature for API tiers.",
    internals: "A Redis Lua script reads and updates the bucket atomically. Fixed windows suffer boundary bursts; sliding logs are accurate but memory-heavy; sliding window counters are a good compromise. Return `429` with `Retry-After` and limit headers. Decide whether to fail open (allow traffic when Redis is down) or fail closed (reject).",
    example: "An API gateway limits each API key to 1,000 requests per minute using a Redis token bucket, with a burst capacity of 100.",
    code: `-- Token bucket, atomic in Redis
local key = KEYS[1]
local rate = tonumber(ARGV[1])      -- tokens per second
local capacity = tonumber(ARGV[2])
local now = tonumber(ARGV[3])

local bucket = redis.call('HMGET', key, 'tokens', 'ts')
local tokens = tonumber(bucket[1]) or capacity
local ts = tonumber(bucket[2]) or now

tokens = math.min(capacity, tokens + (now - ts) * rate)
local allowed = tokens >= 1
if allowed then tokens = tokens - 1 end

redis.call('HMSET', key, 'tokens', tokens, 'ts', now)
redis.call('EXPIRE', key, 3600)
return allowed and 1 or 0`,
    output: "One shared decision per request across all gateway instances.",
    useCases: ["API gateways and public APIs.", "Login attempt throttling.", "Protecting expensive endpoints."],
    mistakes: ["Keeping counters in process memory across multiple instances.", "Using a fixed window and allowing a double burst at the boundary.", "Forgetting to communicate limits and retry timing to clients."],
    followUps: ["Token bucket vs leaky bucket: what is the difference?", "How do you rate limit by IP behind a proxy?", "What happens when the Redis limiter is unavailable?"],
    shortAnswer: "Rate limit per identity with a shared atomic counter such as a Redis token bucket. Return 429 with Retry-After and limit headers. Choose fail-open or fail-closed deliberately and avoid per-instance counters.",
    related: ['sd-load-balancing', 'caching-strategies', 'http-status-codes'],
    tags: ['system-design', 'rate-limiting', 'redis'],
  },
  {
    id: 'sd-cap-theorem',
    title: 'Explain the CAP theorem and why it is often misunderstood.',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'system-design',
    topic: 'sd-distributed',
    summary: 'During a network partition, a distributed system must choose consistency or availability. CAP is about partitions, not a menu of two out of three at all times.',
    explanation: "Consistency means every read sees the most recent write. Availability means every request gets a non-error response. Partition tolerance means the system keeps operating despite dropped messages between nodes.\n\nNetwork partitions are unavoidable, so real systems choose what to do during one: reject some requests to stay consistent (CP) or serve possibly stale data to stay available (AP). When there is no partition, you can have both.",
    why: "The theorem frames a real trade-off in replicated systems. Misreading it as \"pick any two\" leads to poor design discussions.",
    internals: "CAP is formalised for a read/write register. Latency and partition probability matter more in practice; PACELC extends it: if there is a partition, choose A or C, else choose latency or consistency. Dynamo-style systems favour availability with eventual consistency; consensus systems such as etcd favour consistency and may reject writes during a partition.",
    example: "A shopping cart can accept writes during a partition and reconcile later (AP). A bank balance transfer should reject writes rather than risk double spending (CP).",
    code: `Partition occurs:
  CP system -> minority partition rejects writes (timeout/error)
  AP system -> both sides accept writes, conflicts resolved later

No partition:
  PACELC -> trade latency vs consistency on every request`,
    output: "The choice is about behaviour during failure, not a fixed label.",
    useCases: ["Choosing a database for a workload.", "Designing multi-region failover.", "Explaining consistency trade-offs to stakeholders."],
    mistakes: ["Saying \"pick two of three\" as if partitions were optional.", "Assuming AP means no consistency at all.", "Ignoring latency trade-offs when there is no partition."],
    followUps: ["What is PACELC?", "Give an example of a CP and an AP system.", "How does quorum consistency relate to CAP?"],
    shortAnswer: "CAP says that during a network partition a system must sacrifice either consistency or availability. Partitions are unavoidable, so the real question is failure behaviour. Outside partitions, latency and consistency are the trade-off (PACELC).",
    related: ['sd-consistency-models', 'sd-sharding', 'sd-idempotency-distributed'],
    tags: ['cap', 'distributed', 'consistency'],
  },
  {
    id: 'sd-load-balancing',
    title: 'How does load balancing work, and which algorithm should you use?',
    difficulty: 'Intermediate',
    type: 'Architecture',
    category: 'system-design',
    topic: 'sd-scalability',
    summary: 'A load balancer distributes traffic across healthy instances. Use round robin for uniform work, least connections for variable latency, and hashing for session affinity.',
    explanation: "Load balancers operate at layer 4 (TCP) or layer 7 (HTTP). They health-check backends and remove unhealthy instances. Algorithms include round robin, weighted round robin, least connections, least response time and consistent hashing.\n\nSticky sessions keep a user on one instance but complicate scaling and failover. Prefer stateless services with shared session storage.",
    why: "Horizontal scaling only works if traffic is spread and failures are routed around. The balancer is also the place for TLS termination, retries and rate limiting.",
    internals: "L4 balancers forward packets and are fast but cannot inspect HTTP paths. L7 balancers terminate connections and can route by path, header or host. Health checks must test real dependencies carefully; aggressive checks can cause cascading removal. Connection draining lets in-flight requests finish during deploys.",
    example: "An API behind an L7 balancer routes `/api/*` to application instances and `/static/*` to a CDN origin, with least-connections distribution.",
    code: `upstream api {
    least_conn;
    server 10.0.1.10:8080 max_fails=3 fail_timeout=10s;
    server 10.0.1.11:8080 max_fails=3 fail_timeout=10s;
    keepalive 32;
}

server {
    location /api/ { proxy_pass http://api; }
}`,
    output: "Traffic goes to the least busy healthy instance, with failed nodes removed temporarily.",
    useCases: ["Scaling stateless web services.", "Blue/green and canary deployments.", "TLS termination and routing."],
    mistakes: ["Using sticky sessions as the default scaling strategy.", "Health checks that hit a shallow endpoint and miss a broken dependency.", "Retrying non-idempotent requests at the balancer."],
    followUps: ["L4 vs L7: what can each inspect?", "How does consistent hashing help caching?", "What is connection draining?"],
    shortAnswer: "A load balancer spreads requests across healthy instances and removes failures. Choose round robin for uniform work, least connections for variable latency, and hashing for affinity. Prefer stateless services over sticky sessions.",
    related: ['sd-rate-limiter', 'sd-sharding', 'sd-consistent-hashing'],
    tags: ['load-balancing', 'scalability', 'architecture'],
  },
  {
    id: 'sd-sharding',
    title: 'How do you shard a database, and what problems does it create?',
    difficulty: 'Advanced',
    type: 'Architecture',
    category: 'system-design',
    topic: 'sd-scalability',
    summary: 'Sharding partitions data across databases by a shard key. It scales writes and storage but complicates queries, transactions and rebalancing.',
    explanation: "When one database cannot handle the write volume or size, split rows across shards by a key: user id, tenant id, region or time. Each shard is an independent database.\n\nThe shard key determines which queries are single-shard and which must fan out. A poor key creates hot shards. Rebalancing data when adding shards is operationally expensive.",
    why: "Sharding is the last resort after indexes, caching, read replicas and partitioning. It solves scale but adds significant application and operational complexity.",
    internals: "Routing can be done in the application, by a proxy, or by a distributed database. Hash-based sharding spreads load evenly but breaks range queries. Range sharding supports ranges but risks hotspots. Consistent hashing reduces data movement. Cross-shard joins and transactions are avoided by denormalising or using sagas.",
    example: "A multi-tenant SaaS shards by `tenant_id`. All queries include the tenant, so they stay on one shard. A global admin report fans out and aggregates.",
    code: `shard = hash(tenant_id) % shard_count

-- Single-shard query (good)
SELECT * FROM orders WHERE tenant_id = 42 AND id = 9001;

-- Cross-shard query (avoid at scale)
SELECT COUNT(*) FROM orders WHERE created_at > '2026-01-01';`,
    output: "Tenant-scoped queries hit one shard; global reports require fan-out.",
    useCases: ["Multi-tenant SaaS at scale.", "Very large time-series datasets.", "Regional data residency."],
    mistakes: ["Sharding before exhausting simpler scaling options.", "Choosing a key that creates hotspots or requires cross-shard joins.", "Forgetting to plan for resharding."],
    followUps: ["How do you choose a shard key?", "How would you reshard without downtime?", "What is the difference between partitioning and sharding?"],
    shortAnswer: "Sharding splits data across independent databases by a key. It scales writes and storage but makes joins, transactions and rebalancing harder. Shard by the dominant access path, keep queries single-shard, and exhaust simpler options first.",
    related: ['sd-consistent-hashing', 'sd-consistency-models', 'mysql-replication-lag'],
    tags: ['sharding', 'scalability', 'databases'],
  },
  {
    id: 'sd-consistent-hashing',
    title: 'What is consistent hashing and why do caches use it?',
    difficulty: 'Expert',
    type: 'Conceptual',
    category: 'system-design',
    topic: 'sd-distributed',
    summary: 'Consistent hashing maps keys and nodes onto a ring so adding or removing a node moves only a small fraction of keys instead of nearly all of them.',
    explanation: "With `hash(key) % N`, changing N remaps almost every key, invalidating caches and forcing mass data movement. Consistent hashing places nodes and keys on a hash ring. A key belongs to the first node clockwise from its position.\n\nAdding a node only takes over the keys between it and its predecessor. Virtual nodes (multiple ring positions per physical node) smooth out uneven distribution.",
    why: "Cache clusters and distributed stores need to add or remove nodes without a storm of misses. Consistent hashing bounds the disruption.",
    internals: "The ring is usually 2^32 positions. Each physical node gets many virtual positions to approximate an even spread. Replication places copies on the next N distinct nodes clockwise. Redis Cluster uses hash slots (16,384) rather than a pure ring, which achieves a similar goal.",
    example: "A Redis cache with 10 nodes loses about 10% of keys when one node is added with consistent hashing, versus roughly 90% with modulo hashing.",
    code: `// Simplified ring lookup
function getNode(key, ring) {
  const hash = murmur3(key);
  const point = ring.firstPointAtOrAfter(hash);
  return ring.nodeAt(point); // wraps to the first node
}

// Virtual nodes per physical node improve balance
for (let i = 0; i < 150; i++) {
  ring.add(hash(\`\${node.id}#\${i}\`), node);
}`,
    output: "Only keys owned by the changed node's range move.",
    useCases: ["Distributed caches.", "Sharded storage clusters.", "Load balancing with affinity."],
    mistakes: ["Using too few virtual nodes, causing uneven load.", "Hashing keys that change frequently, defeating cache affinity.", "Forgetting replication needs a different placement strategy."],
    followUps: ["How many virtual nodes do you need?", "How does Redis Cluster use hash slots?", "What happens when a node fails?"],
    shortAnswer: "Consistent hashing places keys and nodes on a ring so adding or removing a node moves only its share of keys. Virtual nodes balance the ring. It is the standard approach for cache clusters and sharded storage.",
    related: ['sd-sharding', 'caching-strategies', 'sd-load-balancing'],
    tags: ['consistent-hashing', 'distributed', 'caching'],
  },
  {
    id: 'sd-cache-invalidation',
    title: 'How do you invalidate caches correctly in a distributed system?',
    difficulty: 'Advanced',
    type: 'Architecture',
    category: 'system-design',
    topic: 'sd-caching',
    summary: 'Prefer short TTLs plus delete-on-write, publish invalidation events, and design for stale reads rather than assuming perfect coherence.',
    explanation: "Cache invalidation is hard because multiple layers (browser, CDN, application cache, database buffer pool) can hold copies. Updating all of them atomically is usually impossible.\n\nPractical strategies: set a TTL as a safety net, delete the cache key after a successful database write, and publish an invalidation event for other nodes. For CDNs, purge by URL or use versioned asset names.",
    why: "Stale data erodes trust and can cause incorrect business decisions. A clear invalidation strategy is part of the cache design, not an afterthought.",
    internals: "Delete-after-write is preferred over update-after-write because it avoids writing a value that a concurrent read may overwrite. A race exists: a read may load old data just before the write and repopulate the cache afterwards. Versioned keys (`product:42:v7`) avoid that race by changing the key. Message buses distribute invalidations, but delivery is at-least-once and out of order.",
    example: "A product update commits to the database, deletes `product:42`, and publishes an invalidation event. Other instances drop their local caches. A 5-minute TTL bounds any missed invalidation.",
    code: `async function updateProduct(id, patch) {
  const updated = await db.products.update(id, patch);
  await cache.del(\`product:\${id}\`);
  await bus.publish('product.updated', { id, version: updated.version });
  return updated;
}

// Consumer
bus.subscribe('product.updated', async ({ id }) => {
  await cache.del(\`product:\${id}\`);
});`,
    output: "Caches converge to the new value, with a TTL as a backstop.",
    useCases: ["Product and content updates.", "CDN asset invalidation.", "Permission changes that must take effect quickly."],
    mistakes: ["Caching forever with no TTL.", "Updating the cache before the database commit succeeds.", "Assuming an invalidation event is delivered exactly once and in order."],
    followUps: ["Why delete instead of update the cache?", "How do versioned keys avoid races?", "How would you invalidate a CDN?"],
    shortAnswer: "Use short TTLs, delete keys after successful writes, and publish invalidation events to other nodes. Version keys to avoid read-repopulate races. Accept eventual consistency and design the product around a bounded staleness window.",
    related: ['caching-strategies', 'http-caching', 'sd-message-queue-decoupling'],
    tags: ['caching', 'invalidation', 'distributed'],
  },
  {
    id: 'sd-message-queue-decoupling',
    title: 'How does a message queue decouple services, and what new failure modes appear?',
    difficulty: 'Intermediate',
    type: 'Architecture',
    category: 'system-design',
    topic: 'sd-messaging',
    summary: 'A queue buffers work between producers and consumers, absorbing spikes and allowing independent scaling. It introduces duplicates, ordering and poison-message problems.',
    explanation: "A producer publishes a message and moves on. Consumers process at their own pace, and the queue buffers during spikes. New consumers can be added for new purposes without changing the producer.\n\nThe trade-off is asynchronous complexity: delivery is usually at-least-once, ordering may not be guaranteed, and failures must be retried and dead-lettered.",
    why: "Synchronous chains fail together and amplify latency. Queues isolate failure domains and let slow work happen off the request path.",
    internals: "RabbitMQ uses exchanges and queues with per-message acks. Kafka uses partitioned, ordered logs with consumer offsets. Retries need backoff and a max attempt count. A dead-letter queue captures poison messages. The transactional outbox pattern prevents losing an event between a database commit and a publish.",
    example: "Checkout publishes `order.created`. Email, inventory and analytics consumers process independently. A spike in orders fills the queue rather than timing out checkout.",
    code: `Request path:
  POST /orders -> save order (DB) -> publish event -> 202 Accepted

Async consumers:
  email-worker      (retry 3x -> DLQ)
  inventory-worker  (idempotent by order id)
  analytics-worker  (can lag, batch writes)`,
    output: "Checkout stays fast while downstream work drains asynchronously.",
    useCases: ["Order processing and notifications.", "Image and video transcoding.", "Event-driven microservices."],
    mistakes: ["Publishing before the database commit, losing events on failure.", "Assuming exactly-once delivery.", "No dead-letter queue, so a poison message blocks the queue."],
    followUps: ["What is the transactional outbox pattern?", "How do you preserve ordering?", "When would you use Kafka instead of RabbitMQ?"],
    shortAnswer: "A queue decouples producers from consumers, buffers spikes and enables independent scaling. In return you must handle duplicate delivery, ordering, retries and poison messages. Use an outbox and idempotent consumers.",
    related: ['rabbitmq-exchanges-acks', 'saga-pattern', 'sd-idempotency-distributed'],
    tags: ['messaging', 'decoupling', 'architecture'],
  },
  {
    id: 'sd-idempotency-distributed',
    title: 'Why is idempotency essential in distributed systems?',
    difficulty: 'Advanced',
    type: 'Architecture',
    category: 'system-design',
    topic: 'sd-distributed',
    summary: 'Retries and at-least-once delivery make duplicates inevitable. Idempotent operations produce the same result when repeated, so retries are safe.',
    explanation: "Networks time out, clients retry, queues redeliver and workers restart. Any operation that can be attempted more than once must tolerate duplicates.\n\nIdempotency can be natural (set a value to X) or engineered (deduplicate by a request or event id). The deduplication record and the side effect must be committed atomically, or a crash can leave one without the other.",
    why: "Without idempotency, retries create duplicate orders, double charges and repeated emails. It is the foundation of reliable at-least-once processing.",
    internals: "Store a unique idempotency key with a unique constraint. On conflict, return the stored result. For events, keep a processed-events table keyed by event id. The outbox pattern writes the event and the business change in one transaction, then publishes asynchronously. Exactly-once end-to-end is usually at-least-once plus deduplication.",
    example: "A payment worker receives the same `payment.requested` event twice. The idempotency table rejects the second attempt and returns the first result.",
    code: `BEGIN;

INSERT INTO processed_events (event_id)
VALUES ('evt_8f21')
ON CONFLICT DO NOTHING;

-- Only proceed if the insert actually happened
-- (0 rows affected means already processed)

UPDATE accounts SET balance = balance - 500
WHERE id = 1 AND balance >= 500;

COMMIT;`,
    output: "The duplicate event is detected and the balance is debited once.",
    useCases: ["Payment and order processing.", "Webhook consumers.", "Queue workers and scheduled jobs."],
    mistakes: ["Recording the key after performing the side effect.", "Using a non-unique or too-short key.", "Assuming a message broker provides exactly-once end-to-end."],
    followUps: ["How does the outbox pattern work?", "Where should the deduplication record live?", "How long should idempotency keys be retained?"],
    shortAnswer: "Idempotency makes repeated operations safe by deduplicating on a unique key and committing that record with the side effect. It is required because retries and at-least-once delivery are unavoidable. Exactly-once is achieved through deduplication, not assumption.",
    related: ['rest-idempotency', 'concurrency-races', 'sd-message-queue-decoupling'],
    tags: ['idempotency', 'distributed', 'reliability'],
  },
  {
    id: 'sd-consistency-models',
    title: 'Explain consistency models: strong, eventual and read-your-writes.',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'system-design',
    topic: 'sd-distributed',
    summary: 'Strong consistency guarantees reads see the latest write; eventual consistency converges over time; read-your-writes guarantees a user sees their own update.',
    explanation: "**Strong consistency** (linearizability) makes the system behave like a single copy: a completed write is immediately visible to all reads. It usually requires coordination and costs latency or availability.\n\n**Eventual consistency** guarantees that replicas converge if writes stop. Reads may be stale temporarily. **Read-your-writes** is a session guarantee: a client sees its own updates, often implemented by routing to the primary or tracking a version.",
    why: "Most systems cannot afford strong consistency everywhere. Choosing per operation lets you keep checkout correct while a like counter can lag.",
    internals: "Replication lag creates stale reads. Quorum reads and writes (R + W > N) provide stronger guarantees. Vector clocks and version vectors detect conflicts. Session tokens or GTIDs can implement read-your-writes. CRDTs merge concurrent updates without coordination.",
    example: "A profile update redirects to the primary for a few seconds, then returns to replicas. A social feed may show a post a few seconds late.",
    code: `Write to primary -> capture version/GTID
Set session cookie: last_write=0/16B6A2
Read from replica -> wait until replica has applied 0/16B6A2
After a short window -> allow normal replica reads`,
    output: "The user sees their own update without forcing every read to the primary.",
    useCases: ["Multi-region databases.", "Social feeds and counters.", "Profile and settings updates."],
    mistakes: ["Assuming replication is instantaneous.", "Using eventual consistency for balances or inventory without safeguards.", "Implementing read-your-writes by pinning a user to a replica forever."],
    followUps: ["What is a quorum?", "How do CRDTs achieve eventual consistency?", "How would you implement monotonic reads?"],
    shortAnswer: "Strong consistency makes all reads see the latest write. Eventual consistency converges later. Read-your-writes guarantees a client sees its own changes. Pick the weakest model each operation can tolerate and implement it explicitly.",
    related: ['sd-cap-theorem', 'mysql-replication-lag', 'sd-sharding'],
    tags: ['consistency', 'distributed', 'replication'],
  },
]
