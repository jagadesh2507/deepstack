import type { Question } from '../types'

export const gitQuestions: Question[] = [
  {
    id: 'git-merge-vs-rebase',
    title: 'git merge vs git rebase: when should you use each?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'git',
    topic: 'git-workflows',
    summary: 'Merge preserves history and creates a merge commit. Rebase rewrites your commits onto a new base for a linear history. Never rebase shared branches.',
    explanation: "`git merge` combines two branches and creates a merge commit with two parents. The original commits are unchanged, so history shows exactly what happened.\n\n`git rebase` replays your commits on top of another base, creating new commits with new hashes. The result is linear and easier to read, but it rewrites history. Rebasing a branch others have pulled forces them to reconcile diverged histories.",
    why: "Teams need a shared rule. Merge is safe for public branches; rebase is excellent for cleaning up a local feature branch before merging.",
    internals: "Merge uses a three-way merge with the common ancestor. Conflicts are resolved once in the merge commit. Rebase applies each commit in turn, so conflicts can appear repeatedly; `git rebase --continue` proceeds after each resolution. `git pull --rebase` fetches and replays local commits. Force-pushing a rebased branch requires `--force-with-lease`.",
    example: "Update a feature branch with `main` using rebase to keep it current, then merge it with a merge commit or fast-forward depending on team policy.",
    code: `# Keep a local feature branch current (private branch)
git fetch origin
git rebase origin/main

# Resolve conflicts
git add <file>
git rebase --continue

# Integrate into main (team policy: merge commit)
git switch main
git pull
git merge --no-ff feature/login

# If you must force-push a rebased branch
git push --force-with-lease`,
    output: "A linear feature branch integrated into main with an explicit merge commit.",
    useCases: ["Keeping feature branches current.", "Cleaning up local commits before review.", "Maintaining a readable release history."],
    mistakes: ["Rebasing a branch that others are working on.", "Using plain `--force` instead of `--force-with-lease`.", "Merging with unresolved conflicts or a dirty working tree."],
    followUps: ["What is a fast-forward merge?", "How does `git pull --rebase` differ from `git pull`?", "How do you undo a bad rebase?"],
    shortAnswer: "Merge preserves history and is safe for shared branches. Rebase rewrites your commits for a linear history and is best on private branches. Never rebase a branch others have pulled, and use `--force-with-lease` when necessary.",
    related: ['git-reset-vs-revert', 'docker-image-vs-container', 'sd-message-queue-decoupling'],
    tags: ['git', 'branching', 'history'],
  },
  {
    id: 'git-reset-vs-revert',
    title: 'git reset vs git revert: how do you undo a commit safely?',
    difficulty: 'Intermediate',
    type: 'Scenario',
    category: 'git',
    topic: 'git-workflows',
    summary: '`reset` moves the branch pointer and can discard work; `revert` creates a new commit that undoes a previous one. Use revert on shared branches.',
    explanation: "`git reset` moves `HEAD` and the branch ref. `--soft` keeps changes staged, `--mixed` (default) keeps them in the working tree, and `--hard` discards them. On a shared branch, reset rewrites history and breaks everyone else.\n\n`git revert <commit>` creates a new commit with the inverse changes. History is preserved, so it is safe for pushed branches.",
    why: "Undoing safely depends on whether the commit is shared. Reset is a local history tool; revert is a public correction.",
    internals: "Reset changes the branch ref and optionally the index and working tree. The old commits remain reachable via reflog until garbage collection. Revert computes the reverse diff and commits it, which can conflict if later commits touched the same lines. `git restore` is the modern command for discarding working tree changes.",
    example: "A bad migration was pushed to main. `git revert <sha>` creates a corrective commit that everyone can pull. A local commit with a typo can be amended or reset.",
    code: `# Undo the last local commit, keep changes staged
git reset --soft HEAD~1

# Undo a pushed commit safely
git revert 4f2a9c1
git push

# Discard unstaged changes to one file
git restore path/to/file.cs

# Recover after a bad reset
git reflog
git reset --hard HEAD@{2}`,
    output: "Shared history gets a new corrective commit; local history can be rewritten.",
    useCases: ["Reverting a broken deploy.", "Fixing the last local commit.", "Recovering from an accidental reset."],
    mistakes: ["Using `reset --hard` on a shared branch.", "Assuming revert erases the original commit from history.", "Forgetting that reverting a merge commit needs `-m`."],
    followUps: ["What does the reflog store?", "How do you revert a merge commit?", "When is `git restore` better than `git reset`?"],
    shortAnswer: "Reset moves the branch pointer and can discard changes; it rewrites history. Revert adds a new commit that undoes an earlier one and is safe on shared branches. Use revert for pushed commits and reset for local cleanup.",
    related: ['git-merge-vs-rebase', 'dockerfile-layers', 'sd-consistency-models'],
    tags: ['git', 'undo', 'recovery'],
  },
]

export const dockerQuestions: Question[] = [
  {
    id: 'docker-image-vs-container',
    title: 'What is the difference between a Docker image and a container?',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'docker',
    topic: 'docker-fundamentals',
    summary: 'An image is an immutable, layered filesystem and configuration. A container is a running instance of an image with its own writable layer and process.',
    explanation: "An image is built from a Dockerfile and stored as read-only layers. It contains the application, dependencies and metadata such as the entrypoint and environment defaults.\n\nA container is a running process isolated with Linux namespaces and cgroups, using the image layers plus a thin writable layer. Multiple containers can run from the same image without affecting each other.",
    why: "This separation enables reproducible builds and fast startup. Images are artefacts you version, scan and ship; containers are ephemeral runtime instances.",
    internals: "Layers are content-addressed and cached. The writable layer is lost when the container is removed unless data is in a volume. Namespaces isolate processes, network and mounts; cgroups limit CPU and memory. Containers share the host kernel, unlike virtual machines.",
    example: "CI builds `api:1.4.2` once and pushes it. Production runs three containers from that exact image.",
    code: `docker build -t api:1.4.2 .
docker run -d --name api-1 -p 8080:8080 api:1.4.2
docker run -d --name api-2 -p 8081:8080 api:1.4.2

docker ps
docker exec -it api-1 sh`,
    output: "Two isolated containers run from one immutable image.",
    useCases: ["Consistent build and deploy artefacts.", "Local development environments.", "Horizontal scaling of a service."],
    mistakes: ["Storing persistent data in the container writable layer.", "Treating a container as a virtual machine and installing packages at runtime.", "Using the `latest` tag in production."],
    followUps: ["What happens to data when a container is removed?", "How do volumes differ from bind mounts?", "Why do containers start faster than VMs?"],
    shortAnswer: "An image is an immutable layered artefact; a container is a running instance with a writable layer. Containers are ephemeral, so persist data in volumes. Build images once and run many containers from them.",
    related: ['dockerfile-layers', 'docker-compose', 'sd-load-balancing'],
    tags: ['docker', 'containers', 'images'],
  },
  {
    id: 'dockerfile-layers',
    title: 'How do Dockerfile layers and caching affect build speed and image size?',
    difficulty: 'Intermediate',
    type: 'Performance',
    category: 'docker',
    topic: 'docker-fundamentals',
    summary: 'Each instruction creates a cached layer. Order instructions from least to most frequently changing, use multi-stage builds and avoid bloated base images.',
    explanation: "Docker caches each layer keyed by the instruction and the files it uses. If a layer changes, every subsequent layer is rebuilt. Copying the whole source before restoring dependencies invalidates the dependency cache on every code change.\n\nMulti-stage builds separate the build environment from the runtime image, so compilers and SDKs do not ship to production. `.dockerignore` keeps unnecessary files out of the context.",
    why: "Build time and image size directly affect developer feedback and deploy speed. Smaller images also reduce the attack surface.",
    internals: "Each `RUN`, `COPY` and `ADD` creates a layer. Deleting a file in a later layer does not shrink the earlier layer; combine cleanup in the same `RUN`. BuildKit supports cache mounts and parallel stages. Layer digests make caching reproducible across machines.",
    example: "Copy the `.csproj` files and restore packages first, then copy the source. Code changes then reuse the restored dependency layer.",
    code: `# Build stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY *.csproj ./
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /app

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app .
USER app
ENTRYPOINT ["dotnet", "Api.dll"]`,
    output: "Dependency restore is cached; the final image contains only the runtime and published output.",
    useCases: ["CI build optimisation.", "Reducing production image size.", "Speeding up local rebuilds."],
    mistakes: ["Running `apt-get update` and `install` in separate layers.", "Copying `node_modules` or build output into the image.", "Using a full SDK image as the runtime."],
    followUps: ["What is a multi-stage build?", "How does `.dockerignore` affect the build context?", "Why does deleting files in a later layer not reduce size?"],
    shortAnswer: "Every Dockerfile instruction creates a cached layer, so order steps from stable to volatile. Use multi-stage builds, a `.dockerignore`, slim runtime images and combine install-and-clean commands in one layer.",
    related: ['docker-image-vs-container', 'docker-compose', 'git-merge-vs-rebase'],
    tags: ['docker', 'dockerfile', 'performance'],
  },
  {
    id: 'docker-compose',
    title: 'How does Docker Compose model a multi-service application?',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'docker',
    topic: 'docker-compose',
    summary: 'Compose defines services, networks and volumes in YAML, starts them together and gives each service a DNS name on a shared network.',
    explanation: "A `compose.yaml` file declares services, their images or builds, ports, environment, volumes and dependencies. `docker compose up` creates a network and starts the services.\n\nServices reach each other by service name through Docker's embedded DNS. Volumes persist database data. Health checks and `depends_on` control startup order, though they do not guarantee readiness.",
    why: "Compose gives a reproducible local environment for an API, database, cache and queue without installing each dependency on the host.",
    internals: "Compose creates a bridge network per project. Port mappings publish container ports to the host. Named volumes outlive `down` unless removed. `depends_on` with `condition: service_healthy` waits for health checks. Environment variables can come from `.env` files.",
    example: "A local stack with an ASP.NET Core API, PostgreSQL and Redis. The API connects to `db:5432` and `redis:6379` by service name.",
    code: `services:
  api:
    build: .
    ports: ["8080:8080"]
    environment:
      ConnectionStrings__Db: Host=db;Database=app;Username=app;Password=dev
      Redis__Url: redis:6379
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: dev
    volumes: ["pgdata:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      retries: 5
  redis:
    image: redis:7
volumes:
  pgdata:`,
    output: "One command starts the API with its database and cache on an isolated network.",
    useCases: ["Local development environments.", "Integration test stacks.", "Demos and onboarding."],
    mistakes: ["Using Compose as a production orchestrator for critical workloads.", "Assuming `depends_on` waits for the database to accept connections.", "Publishing the database port to the host unnecessarily."],
    followUps: ["How does service discovery work in Compose?", "What is the difference between `depends_on` and a health check?", "When should you move to Kubernetes?"],
    shortAnswer: "Compose declares services, networks and volumes in YAML, starts them together and resolves service names via DNS. Use health checks for readiness, named volumes for data and keep it for local or test environments.",
    related: ['docker-image-vs-container', 'dockerfile-layers', 'sd-load-balancing'],
    tags: ['docker', 'compose', 'local-development'],
  },
]

export const dsaQuestions: Question[] = [
  {
    id: 'big-o-notation',
    title: 'Explain Big-O notation and analyse a simple algorithm.',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'dsa',
    topic: 'dsa-complexity',
    summary: 'Big-O describes how runtime or memory grows with input size, ignoring constants. It helps compare algorithms as n becomes large.',
    explanation: "Big-O upper-bounds growth. `O(1)` is constant, `O(log n)` halves the problem, `O(n)` scans once, `O(n log n)` is typical of efficient sorting, and `O(n²)` is nested loops over the input.\n\nConstants and lower-order terms are dropped because they matter less as n grows. Big-O does not tell you which algorithm is faster for a specific small input; constants and cache behaviour still matter.",
    why: "It gives a shared language for scalability and prevents choosing an algorithm that collapses at production data sizes.",
    internals: "Amortised analysis averages cost over operations, as with dynamic array growth. Space complexity counts extra memory, not the input. Best, average and worst cases can differ: quicksort is `O(n log n)` average but `O(n²)` worst. Hidden costs include hashing, allocation and cache misses.",
    example: "Checking for duplicates with a nested loop is `O(n²)`. Using a hash set is `O(n)` time and `O(n)` space.",
    code: `// O(n^2): every pair
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++)
        if (a[i] == a[j]) return true;

// O(n) time, O(n) space
var seen = new HashSet<int>();
foreach (var x in a)
    if (!seen.Add(x)) return true;`,
    output: "The hash set approach scales linearly instead of quadratically.",
    useCases: ["Choosing data structures.", "Estimating capacity needs.", "Explaining trade-offs in interviews."],
    mistakes: ["Assuming lower complexity is always faster for small n.", "Ignoring space complexity.", "Confusing Big-O with exact runtime."],
    followUps: ["What is amortised O(1)?", "How do you analyse a recursive function?", "Why is a hash lookup average O(1) but worst O(n)?"],
    shortAnswer: "Big-O describes growth rate as input size increases, ignoring constants. It compares scalability, not exact speed. Consider time, space, average versus worst case, and the constant factors that matter at real sizes.",
    related: ['array-vs-linked-list', 'dictionary-internals', 'keyset-pagination'],
    tags: ['big-o', 'complexity', 'algorithms'],
  },
  {
    id: 'array-vs-linked-list',
    title: 'Array vs linked list: how do their performance characteristics differ?',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'dsa',
    topic: 'dsa-structures',
    summary: 'Arrays offer O(1) indexing and cache-friendly iteration but costly middle inserts. Linked lists insert in O(1) at a known node but have O(n) lookup and poor locality.',
    explanation: "An array stores elements contiguously. Random access is `O(1)`, iteration is cache-friendly, and appending is amortised `O(1)` for a dynamic array. Inserting or deleting in the middle shifts elements, which is `O(n)`.\n\nA linked list stores nodes with pointers. Insertion or deletion at a known node is `O(1)`, but finding that node is `O(n)`, and nodes are scattered in memory, causing cache misses.",
    why: "The theoretical complexity often hides the constant factor. In practice, arrays outperform linked lists for most workloads because of CPU caching and prefetching.",
    internals: "A dynamic array doubles capacity on growth, copying elements. A doubly linked list needs extra memory per node for two pointers. Iterating a linked list follows pointers, which defeats prefetching. A `List<T>` in .NET is an array-backed list, which is why indexing is fast and front insertion is slow.",
    example: "A leaderboard reads by index and appends scores: an array-backed list is ideal. A queue with frequent removal from the front benefits from a deque or a linked structure.",
    code: `// Array: O(1) index, O(n) middle insert
var items = new List<int> { 10, 20, 30 };
Console.WriteLine(items[1]);  // 20
items.Insert(1, 15);          // shifts 20, 30

// Linked list: O(1) insert at a known node
var list = new LinkedList<int>();
var node = list.AddLast(20);
list.AddAfter(node, 25);      // no shifting`,
    output: "Array indexing is fast; linked-list insertion avoids shifting but requires the node.",
    useCases: ["Arrays for most collections and lookups by index.", "Linked lists for queues, LRU caches and splice-heavy structures.", "Deques for double-ended operations."],
    mistakes: ["Choosing a linked list for iteration because insertion is theoretically O(1).", "Ignoring cache locality in performance-sensitive code.", "Using `Insert(0, x)` on a list in a loop."],
    followUps: ["What is a deque?", "Why is a dynamic array append amortised O(1)?", "How would you implement an LRU cache?"],
    shortAnswer: "Arrays give constant-time indexing and great cache locality but shift elements on middle inserts. Linked lists insert and delete in constant time at a known node but require linear search and have poor locality. Arrays win for most real workloads.",
    related: ['big-o-notation', 'list-capacity-performance', 'dictionary-internals'],
    tags: ['data-structures', 'arrays', 'linked-lists'],
  },
]
