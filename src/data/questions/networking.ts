import type { Question } from '../types'

export const networkingQuestions: Question[] = [
  {
    id: 'dns-resolution',
    title: 'Walk through what happens when a browser resolves a domain name.',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'networking',
    topic: 'dns',
    summary: 'The browser checks its cache, the OS resolver queries a recursive resolver, which walks the root, TLD and authoritative nameservers to return an IP.',
    explanation: "The browser checks its own cache, then the OS cache and hosts file. If unresolved, the stub resolver asks a recursive resolver (often the ISP or a public resolver such as 1.1.1.1).\n\nThe recursive resolver asks a root server, which points to the TLD (for `.com`), then the authoritative nameserver for the domain, which returns the record. The resolver caches it for the TTL and returns the IP to the client.",
    why: "DNS is the first network dependency for almost every request. Failures here look like \"the site is down\" even when the application is healthy.",
    internals: "Records: `A`/`AAAA` for addresses, `CNAME` for aliases, `MX` for mail, `TXT` for verification, `NS` for delegation, `SOA` for zone authority. UDP port 53 is the default; large responses use TCP or EDNS. TTL controls caching. DNSSEC adds signatures. Resolvers may return multiple addresses and clients try them in order or in parallel.",
    example: "A short TTL allows fast failover but increases query volume. A long TTL reduces load but slows propagation of changes.",
    code: `dig api.example.com A +short
# 203.0.113.10

dig api.example.com CNAME +short
# api-lb.us-east-1.elb.amazonaws.com.

dig example.com NS +short
# ns-1.awsdns-00.com.`,
    output: "The domain resolves to one or more IP addresses with the configured TTL.",
    useCases: ["Debugging connectivity and failover.", "Configuring custom domains.", "Understanding CDN and load balancer aliases."],
    mistakes: ["Assuming DNS changes propagate instantly; TTLs and caches delay them.", "Using a CNAME at the zone apex where it is not allowed.", "Ignoring IPv6 `AAAA` records."],
    followUps: ["What is the difference between recursive and authoritative DNS?", "How does DNSSEC prevent spoofing?", "Why might different clients resolve different IPs?"],
    shortAnswer: "The browser and OS caches are checked, then a recursive resolver walks root, TLD and authoritative servers to find the record. The answer is cached for its TTL. DNS is a distributed, cached hierarchy, not a single lookup.",
    related: ['tcp-handshake', 'http-versions', 'tls-handshake'],
    tags: ['dns', 'networking', 'resolution'],
    ta: {
      title: 'Browser ஒரு domain name-ஐ resolve பண்ணும்போது என்ன நடக்கும்?',
      summary: 'Browser cache, OS cache, recursive resolver, root → TLD → authoritative nameserver என்று போய் IP கிடைக்கும், TTL வரை cache ஆகும்.',
      shortAnswer: 'DNS ஒரு cached hierarchy. TTL முடியும் வரை பழைய IP இருக்கும், அதனால DNS change உடனே எல்லா இடத்திலும் தெரியாது.',
    },
  },
  {
    id: 'tcp-handshake',
    title: 'Explain the TCP three-way handshake and connection teardown.',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'networking',
    topic: 'tcp-ip',
    summary: 'SYN, SYN-ACK and ACK establish a connection and synchronise sequence numbers. Teardown uses FIN/ACK in both directions.',
    explanation: "The client sends `SYN` with an initial sequence number. The server replies `SYN-ACK` with its own sequence number and acknowledges the client's. The client sends `ACK`, and the connection is established.\n\nTeardown is usually four steps: each side sends `FIN`, the other acknowledges, and the side that initiated waits in `TIME_WAIT` to absorb delayed packets.",
    why: "The handshake confirms reachability and establishes reliable sequencing. Its round trip is a real latency cost, which is why connection reuse and TLS resumption matter.",
    internals: "Sequence numbers track bytes in each direction. The handshake costs one RTT before data can flow; TLS adds more. `TIME_WAIT` lasts twice the maximum segment lifetime. SYN cookies defend against SYN flood attacks. TCP Fast Open and keep-alive reduce repeated handshake costs.",
    example: "A new HTTPS connection to a distant server pays TCP plus TLS round trips before the first byte of the request. Reusing connections avoids this.",
    code: `Client                          Server
  | ---- SYN (seq=x) ------------> |
  | <--- SYN-ACK (seq=y, ack=x+1) -|
  | ---- ACK (ack=y+1) ----------> |
  | ===== data can flow ========== |

Teardown:
  | ---- FIN --------------------> |
  | <--- ACK ----------------------|
  | <--- FIN ----------------------|
  | ---- ACK --------------------> |`,
    output: "The connection is established after one round trip and closed symmetrically.",
    useCases: ["Diagnosing connection latency.", "Understanding connection pooling benefits.", "Recognising SYN flood attacks."],
    mistakes: ["Confusing the handshake with the TLS handshake.", "Assuming TCP guarantees message boundaries; it is a byte stream.", "Ignoring `TIME_WAIT` accumulation on busy servers."],
    followUps: ["What is a SYN flood?", "Why does TCP need sequence numbers?", "How does keep-alive reduce handshake overhead?"],
    shortAnswer: "TCP establishes a connection with SYN, SYN-ACK and ACK, synchronising sequence numbers in one round trip. Teardown uses FIN/ACK. Handshakes add latency, so connection reuse and pooling are important.",
    related: ['tcp-vs-udp', 'tls-handshake', 'http-versions'],
    tags: ['tcp', 'networking', 'handshake'],
  },
  {
    id: 'tcp-vs-udp',
    title: 'TCP vs UDP: when would you choose each?',
    difficulty: 'Beginner',
    type: 'Conceptual',
    category: 'networking',
    topic: 'tcp-ip',
    summary: 'TCP is reliable, ordered and connection-oriented. UDP is connectionless and unreliable but has lower latency and no head-of-line blocking.',
    explanation: "TCP guarantees delivery, ordering and flow control. It retransmits lost segments, which is ideal for HTTP, databases, email and file transfer.\n\nUDP sends datagrams with no delivery guarantee or ordering. It is used for DNS, video streaming, gaming and VoIP, where a late packet is worse than a lost one. QUIC builds reliability on top of UDP with per-stream ordering.",
    why: "The transport choice shapes latency and failure behaviour. Using TCP for real-time media causes stalls; using UDP for file transfer means implementing reliability yourself.",
    internals: "TCP has congestion control, windowing and head-of-line blocking: a lost packet blocks later data on the same connection. UDP has no handshake and no congestion control, so applications must handle both. QUIC avoids TCP head-of-line blocking and supports 0-RTT resumption.",
    example: "A video call tolerates dropped frames but not a two-second retransmission stall. A bank transfer needs every byte in order.",
    code: `TCP:  HTTP/1.1, HTTP/2, SSH, SMTP, PostgreSQL
UDP:  DNS (usually), DHCP, QUIC (HTTP/3), VoIP, games

TCP:  ordered, reliable, connection state, retransmits
UDP:  unordered, unreliable, stateless, low overhead`,
    output: "The application protocol determines which trade-offs are acceptable.",
    useCases: ["Choosing a transport for real-time media.", "Understanding HTTP/3.", "Debugging packet loss."],
    mistakes: ["Saying UDP is always faster; it is lighter, not guaranteed faster.", "Assuming UDP is secure or encrypted by default.", "Ignoring head-of-line blocking in TCP."],
    followUps: ["How does QUIC improve on TCP?", "What is head-of-line blocking?", "Why does DNS use UDP?"],
    shortAnswer: "TCP provides reliable, ordered delivery with connection state. UDP is connectionless with lower overhead and no ordering guarantees. Use TCP when correctness matters and UDP for latency-sensitive, loss-tolerant traffic.",
    related: ['tcp-handshake', 'http-versions', 'dns-resolution'],
    tags: ['tcp', 'udp', 'transport'],
  },
  {
    id: 'http-versions',
    title: 'HTTP/1.1 vs HTTP/2 vs HTTP/3: what changed?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'networking',
    topic: 'http-net',
    summary: 'HTTP/1.1 uses text and limited parallelism; HTTP/2 multiplexes streams over one TCP connection; HTTP/3 runs over QUIC/UDP and removes TCP head-of-line blocking.',
    explanation: "HTTP/1.1 is a text protocol. Browsers open several connections per origin to work around one-request-at-a-time behaviour, and head-of-line blocking occurs at the connection level.\n\nHTTP/2 introduces binary framing, multiplexed streams over a single connection, header compression (HPACK) and server push. A lost TCP packet still blocks all streams, because TCP delivers in order.\n\nHTTP/3 uses QUIC over UDP, with independent streams, TLS 1.3 built in and faster connection establishment. Packet loss affects only the affected stream.",
    why: "Protocol choice affects latency, especially on lossy mobile networks. HTTP/2 changed optimisation practices, and HTTP/3 improves unreliable connections.",
    internals: "HTTP/2 flow control is per stream and connection. HPACK compresses headers but requires state. QUIC integrates TLS 1.3, supports 0-RTT resumption and connection migration. Servers advertise HTTP/3 via `Alt-Svc`. CDNs often negotiate the best version automatically.",
    example: "A page with 100 small assets benefits from HTTP/2 multiplexing. On a lossy mobile connection, HTTP/3 avoids one lost packet stalling every asset.",
    code: `HTTP/1.1  GET /a.css  (connection 1)
          GET /b.js   (connection 2)

HTTP/2    one connection
          stream 1: /a.css
          stream 3: /b.js
          stream 5: /api/data

HTTP/3    QUIC streams, independent loss recovery`,
    output: "Later versions reduce connection overhead and head-of-line blocking.",
    useCases: ["Performance tuning for web assets.", "Mobile and high-latency networks.", "Configuring CDNs and servers."],
    mistakes: ["Domain-sharding assets for HTTP/2, which is counterproductive.", "Assuming HTTP/2 encrypts by itself; TLS is still required in browsers.", "Expecting HTTP/3 to help a slow origin server."],
    followUps: ["What is HPACK?", "Why does HTTP/3 use UDP?", "How do browsers discover HTTP/3 support?"],
    shortAnswer: "HTTP/1.1 is text-based with limited parallelism. HTTP/2 multiplexes streams on one TCP connection but still suffers TCP head-of-line blocking. HTTP/3 runs over QUIC/UDP with independent streams and faster setup.",
    related: ['tcp-vs-udp', 'tls-handshake', 'http-caching'],
    tags: ['http', 'http2', 'http3', 'quic'],
  },
  {
    id: 'tls-handshake',
    title: 'How does a TLS handshake establish a secure connection?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'networking',
    topic: 'http-net',
    summary: 'The client and server negotiate parameters, verify certificates, and derive shared session keys using asymmetric cryptography, then switch to fast symmetric encryption.',
    explanation: "In TLS 1.3, the client sends a `ClientHello` with supported versions, cipher suites and a key share. The server responds with `ServerHello`, its key share, certificate and signature. Both sides derive the same shared secret and verify the certificate chain against trusted roots.\n\nAfter the handshake, traffic is encrypted with symmetric keys. TLS 1.3 completes in one round trip and supports 0-RTT resumption for repeat connections.",
    why: "HTTPS provides confidentiality, integrity and authentication. Without certificate verification, encryption alone does not prevent a man-in-the-middle.",
    internals: "Key exchange uses ephemeral Diffie-Hellman (forward secrecy): compromising the server's long-term key later does not decrypt past sessions. Certificates bind a public key to a domain and are signed by a CA. SNI tells the server which certificate to present. HSTS forces HTTPS. TLS 1.2 needs two round trips.",
    example: "A browser connects to `api.example.com`, validates the certificate chain for that hostname, derives keys, and sends the HTTP request over the encrypted channel.",
    code: `TLS 1.3
ClientHello  (key share, versions, SNI)
              ->
             ServerHello (key share), Certificate,
             CertificateVerify, Finished
              <-
Finished
              ->
Application data (symmetric AEAD)`,
    output: "Both sides share session keys and verify the server's identity.",
    useCases: ["HTTPS APIs and websites.", "Mutual TLS between services.", "Secure database connections."],
    mistakes: ["Disabling certificate validation to fix an error.", "Assuming TLS protects data at rest.", "Ignoring certificate expiry and rotation."],
    followUps: ["What is forward secrecy?", "How does mutual TLS differ?", "What is SNI and what privacy issue does it have?"],
    shortAnswer: "TLS negotiates parameters, exchanges ephemeral keys, verifies the server certificate and derives symmetric session keys. TLS 1.3 needs one round trip and provides forward secrecy. Certificate validation is essential to prevent MITM attacks.",
    related: ['http-versions', 'tcp-handshake', 'jwt-authentication'],
    tags: ['tls', 'https', 'security'],
  },
  {
    id: 'cors',
    title: 'How does CORS work, and why does a preflight request happen?',
    difficulty: 'Intermediate',
    type: 'Debugging',
    category: 'networking',
    topic: 'http-net',
    summary: 'CORS is a browser-enforced policy. The server declares allowed origins with headers; non-simple requests trigger an OPTIONS preflight first.',
    explanation: "The same-origin policy prevents a page from reading responses from another origin by default. CORS relaxes this: the server returns `Access-Control-Allow-Origin` and related headers, and the browser decides whether to expose the response.\n\nA request with a non-simple method, custom headers or a JSON content type triggers a preflight `OPTIONS` request. The browser checks the allowed methods and headers before sending the real request.",
    why: "Without CORS, any site could read authenticated data from another site using the user's cookies. The browser enforces the boundary; servers opt in explicitly.",
    internals: "Simple requests (GET/POST with form content types) skip preflight but still need the response header. `Access-Control-Allow-Credentials: true` cannot be combined with `*` origin. `Vary: Origin` prevents cache poisoning when reflecting origins. Preflight results are cached via `Access-Control-Max-Age`. CORS does not protect the server from non-browser clients.",
    example: "A React app on `localhost:5173` calls an API on `localhost:8080`. The API must allow the origin, methods and headers, and handle the OPTIONS request.",
    code: `OPTIONS /api/orders
Origin: http://localhost:5173
Access-Control-Request-Method: POST
Access-Control-Request-Headers: content-type, authorization

HTTP/1.1 204 No Content
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Methods: GET, POST, DELETE
Access-Control-Allow-Headers: content-type, authorization
Access-Control-Allow-Credentials: true
Access-Control-Max-Age: 600`,
    output: "The browser permits the real request and exposes the response to JavaScript.",
    useCases: ["SPA calling a separate API origin.", "Third-party API access from browsers.", "Debugging preflight failures."],
    mistakes: ["Adding CORS headers only to the real response and not the OPTIONS response.", "Using `*` with credentials.", "Believing CORS is server-side security."],
    followUps: ["Why can't you use `*` with credentials?", "What makes a request simple?", "How does `Vary: Origin` matter for caching?"],
    shortAnswer: "CORS lets a server declare which browser origins may read its responses. Non-simple requests trigger an OPTIONS preflight. Configure the allowed origin, methods, headers and credentials on both preflight and actual responses.",
    related: ['http-caching', 'csrf-prevention', 'session-vs-jwt'],
    tags: ['cors', 'browser', 'security'],
    ta: {
      title: 'CORS எப்படி வேலை செய்யும், preflight request ஏன் வரும்?',
      summary: 'CORS browser enforce பண்ணும் policy. Server allow பண்ணும் origins-ஐ headers-ல சொல்லும்; custom header/JSON request-க்கு OPTIONS preflight போகும்.',
      shortAnswer: 'Preflight-க்கும் actual response-க்கும் சரியான Access-Control headers வைக்கணும். `*`-ஐ credentials-கூட use பண்ண முடியாது. CORS server security இல்ல, browser security.',
    },
  },
  {
    id: 'jwt-authentication',
    title: 'How does JWT authentication work, and what are its risks?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'networking',
    topic: 'auth',
    summary: 'A JWT is a signed set of claims. The server verifies the signature and trusts the claims until expiry. It is stateless, so revocation is the hard part.',
    explanation: "A JWT has three base64url parts: header, payload and signature. The payload contains claims such as `sub`, `exp`, `iat`, `iss` and roles. The signature proves the token was issued by a trusted party and not modified.\n\nThe client sends it in the `Authorization: Bearer <token>` header. The server verifies the signature, issuer, audience and expiry, then authorises based on claims.",
    why: "JWTs let services validate identity without a session lookup, which suits distributed APIs. The trade-off is that a stolen or leaked token remains valid until it expires.",
    internals: "Signing uses HMAC (shared secret) or RSA/ECDSA (public/private). `alg: none` must be rejected. The payload is encoded, not encrypted, so never put secrets in it. Access tokens should be short-lived; refresh tokens handle renewal. Revocation needs a denylist, token version or short expiry.",
    example: "An SPA receives a 15-minute access token and a 7-day refresh token. The API verifies the access token signature on every request without a database call.",
    code: `{
  "alg": "RS256",
  "typ": "JWT"
}
.
{
  "sub": "user_42",
  "roles": ["admin"],
  "iss": "https://auth.example.com",
  "aud": "api.example.com",
  "exp": 1766000000
}
.
<signature>`,
    output: "The API validates the signature and claims, then authorises the request.",
    useCases: ["Stateless API authentication.", "Service-to-service identity.", "Short-lived delegated access."],
    mistakes: ["Storing tokens in localStorage and exposing them to XSS.", "Accepting `alg: none` or trusting the header's algorithm blindly.", "Putting sensitive data in the payload, which is only encoded."],
    followUps: ["How do you revoke a JWT?", "Access vs refresh tokens: what lifetimes?", "Where should a browser store tokens?"],
    shortAnswer: "A JWT is a signed claim set that the server verifies without a session store. Keep access tokens short-lived, validate signature and claims, never store secrets in the payload, and prefer HttpOnly cookies over localStorage for browser apps.",
    related: ['session-vs-jwt', 'oauth2-flow', 'xss-prevention', 'localstorage-cookies'],
    tags: ['jwt', 'authentication', 'security'],
  },
  {
    id: 'oauth2-flow',
    title: 'Walk through the OAuth 2.0 authorization code flow with PKCE.',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'networking',
    topic: 'auth',
    summary: 'The app redirects the user to the authorization server, receives a short-lived code, and exchanges it (with a PKCE verifier) for tokens. Tokens never touch the browser URL.',
    explanation: "The client generates a code verifier and challenge. It redirects the user to the authorization server with the client id, redirect URI, scopes, state and challenge. The user authenticates and consents.\n\nThe server redirects back with a one-time authorization code. The app exchanges the code plus the verifier at the token endpoint and receives access and refresh tokens. `state` prevents CSRF on the redirect; PKCE prevents code interception.",
    why: "OAuth delegates access without sharing passwords. The code flow keeps tokens out of the browser history and supports public clients such as SPAs and mobile apps.",
    internals: "PKCE uses `S256(code_verifier)` as the challenge. The authorization code is short-lived and single-use. Refresh tokens rotate for confidential clients. Scopes define the granted access. The implicit flow is deprecated because tokens appear in URLs. Client credentials suit machine-to-machine access.",
    example: "\"Sign in with Google\" in a SPA: the app redirects to Google, gets a code, exchanges it with PKCE, and calls the API with the access token.",
    code: `1. verifier = random(43..128 chars)
   challenge = base64url(sha256(verifier))

2. GET /authorize?
     response_type=code
     &client_id=app
     &redirect_uri=https://app/callback
     &scope=openid profile email
     &state=<random>
     &code_challenge=<challenge>
     &code_challenge_method=S256

3. Redirect back: /callback?code=abc&state=<same>

4. POST /token
     grant_type=authorization_code
     &code=abc&code_verifier=<verifier>`,
    output: "The app receives tokens tied to the user's consent and requested scopes.",
    useCases: ["Social login and third-party API access.", "Mobile and SPA authentication.", "Delegated access without password sharing."],
    mistakes: ["Skipping `state` validation.", "Using the implicit flow for SPAs.", "Storing client secrets in public clients."],
    followUps: ["What problem does PKCE solve?", "When would you use client credentials?", "How do refresh tokens rotate?"],
    shortAnswer: "The authorization code flow redirects the user to the provider, returns a one-time code, and exchanges it for tokens. PKCE binds the exchange to the original client. Validate state, use short-lived codes and never expose tokens in URLs.",
    related: ['oidc-vs-oauth', 'jwt-authentication', 'session-vs-jwt'],
    tags: ['oauth', 'pkce', 'authentication'],
  },
  {
    id: 'oidc-vs-oauth',
    title: 'OAuth 2.0 vs OpenID Connect: what is the difference?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'networking',
    topic: 'auth',
    summary: 'OAuth 2.0 delegates access with access tokens. OpenID Connect adds an identity layer with an ID token and a standard userinfo endpoint.',
    explanation: "OAuth answers \"what may this app access on the user's behalf?\" It issues access tokens for APIs. It does not define how to identify the user.\n\nOpenID Connect (OIDC) is built on OAuth 2.0. It adds the `openid` scope, an ID token (a JWT with identity claims) and standard endpoints for discovery and user info. The ID token tells the client who the user is; the access token is for calling APIs.",
    why: "Using OAuth alone for login leads to non-standard hacks and security mistakes. OIDC standardises authentication on top of the same flow.",
    internals: "The ID token contains `iss`, `sub`, `aud`, `exp`, `iat` and often `name` and `email`. It must be validated like any JWT. Discovery is available at `/.well-known/openid-configuration`. OIDC defines the `userinfo` endpoint and session management. Access tokens are opaque to the client in many implementations.",
    example: "A login button uses OIDC to obtain an ID token for the user's identity, then uses the access token to call the user's calendar API.",
    code: `Scopes: openid profile email calendar.read

ID token (identity):
  { "sub": "user_42", "email": "asha@example.com",
    "iss": "https://accounts.example.com", "aud": "app_123" }

Access token (authorization):
  used as Bearer token for https://api.example.com/calendar`,
    output: "The app knows who signed in and what it may access.",
    useCases: ["Single sign-on.", "Social login.", "Delegated API access with identity."],
    mistakes: ["Treating an access token as proof of identity.", "Skipping ID token signature and audience validation.", "Requesting more scopes than needed."],
    followUps: ["What claims must an ID token contain?", "How does discovery simplify integration?", "What is the userinfo endpoint for?"],
    shortAnswer: "OAuth 2.0 grants access to resources; OIDC adds authentication with an ID token and standard identity endpoints. Use OIDC for login and OAuth access tokens for APIs. Validate the ID token's signature, issuer and audience.",
    related: ['oauth2-flow', 'jwt-authentication', 'session-vs-jwt'],
    tags: ['oidc', 'oauth', 'identity'],
  },
  {
    id: 'session-vs-jwt',
    title: 'Session cookies vs JWT: how do you choose?',
    difficulty: 'Intermediate',
    type: 'Architecture',
    category: 'networking',
    topic: 'auth',
    summary: 'Server sessions are revocable and simple but need shared storage. JWTs are stateless and scale across services but are hard to revoke.',
    explanation: "With server sessions, the browser holds an opaque session id in an HttpOnly cookie, and the server stores session state in memory, Redis or a database. Logout deletes the session immediately.\n\nWith JWTs, the token carries claims and is verified by signature. No lookup is needed, which suits many services, but revocation requires a denylist, token versioning or short expiry.",
    why: "The choice affects revocation, scaling, storage and attack surface. Many teams combine short-lived JWTs with refresh tokens and server-side refresh state.",
    internals: "Session cookies need `HttpOnly`, `Secure` and `SameSite`; CSRF protection is still required for state-changing requests. JWT verification is CPU work but no I/O. A shared Redis session store introduces a dependency but enables instant logout. Browser storage of JWTs exposes them to XSS.",
    example: "A monolithic web app with server-rendered pages uses Redis-backed sessions. A mobile client and multiple APIs use short-lived JWTs with rotating refresh tokens.",
    code: `Session:
  Set-Cookie: sid=opaque; HttpOnly; Secure; SameSite=Lax
  Server: Redis GET sid -> userId

JWT:
  Authorization: Bearer eyJhbGciOi...
  Server: verify signature + exp + aud (no lookup)`,
    output: "Sessions allow instant revocation; JWTs avoid a per-request lookup.",
    useCases: ["Web apps with server-rendered pages.", "Mobile and multi-service APIs.", "High-security apps needing instant logout."],
    mistakes: ["Storing JWTs in localStorage in a browser.", "Using long-lived access tokens with no revocation path.", "Forgetting CSRF protection with cookie-based auth."],
    followUps: ["How do you revoke a JWT quickly?", "Why are HttpOnly cookies safer against XSS?", "What does SameSite protect against?"],
    shortAnswer: "Sessions keep state server-side and support instant revocation; JWTs are stateless and scale across services but are hard to revoke. Use HttpOnly cookies for browsers, short-lived tokens, and a revocation strategy.",
    related: ['jwt-authentication', 'csrf-prevention', 'xss-prevention'],
    tags: ['sessions', 'jwt', 'authentication'],
  },
  {
    id: 'xss-prevention',
    title: 'What is XSS and how do you prevent it?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'networking',
    topic: 'security',
    summary: 'Cross-site scripting injects attacker JavaScript into a trusted page. Prevent it with contextual output encoding, safe DOM APIs, CSP and HttpOnly cookies.',
    explanation: "Stored XSS persists malicious content in the database, reflected XSS comes from the request, and DOM XSS is introduced by client-side code that writes untrusted data into the page.\n\nThe core defence is context-aware output encoding: HTML, attribute, URL and JavaScript contexts need different escaping. Use frameworks that escape by default and avoid `innerHTML` with untrusted data. A Content Security Policy limits what injected scripts can do.",
    why: "XSS can steal sessions, perform actions as the user and exfiltrate data. It is consistently one of the most common web vulnerabilities.",
    internals: "React escapes text by default; `dangerouslySetInnerHTML` bypasses that. Sanitise rich HTML with a library such as DOMPurify. `HttpOnly` cookies prevent JavaScript from reading session cookies. CSP with nonces or hashes blocks inline scripts. Trusted Types in Chromium enforces safe sinks.",
    example: "A comment field containing `<img src=x onerror=steal()>` executes when rendered as HTML. Encoding it displays the text instead of running it.",
    code: `// Dangerous
element.innerHTML = userComment;

// Safe: text content escapes markup
element.textContent = userComment;

// Rich HTML: sanitise first
import DOMPurify from 'dompurify';
element.innerHTML = DOMPurify.sanitize(userComment);

// CSP response header
Content-Security-Policy:
  default-src 'self'; script-src 'self' 'nonce-abc123'`,
    output: "Untrusted input is displayed as text or sanitised markup, never executed.",
    useCases: ["User comments and profiles.", "Rich text editors.", "Any page reflecting URL parameters."],
    mistakes: ["Sanitising on input instead of encoding on output.", "Using `innerHTML` with user data.", "Relying on a client-side filter alone."],
    followUps: ["How does CSP mitigate XSS?", "What is DOM-based XSS?", "Why is HttpOnly not enough by itself?"],
    shortAnswer: "XSS injects executable content into a trusted page. Prevent it with context-aware output encoding, safe DOM APIs, HTML sanitisation and a strict CSP. Keep session cookies HttpOnly and never render untrusted input as HTML.",
    related: ['csrf-prevention', 'sql-injection', 'session-vs-jwt'],
    tags: ['xss', 'security', 'browser'],
    ta: {
      title: 'XSS-னா என்ன, எப்படி prevent பண்றது?',
      summary: 'Trusted page-ல attacker JavaScript inject பண்றது XSS. Output encoding, safe DOM APIs, CSP, HttpOnly cookies தான் defence.',
      shortAnswer: 'User input-ஐ எப்பவும் text-ஆ render பண்ணுங்க; `innerHTML`-ல நேரடியா போடாதீங்க. Rich HTML-க்கு DOMPurify sanitize + CSP use பண்ணுங்க.',
    },
  },
  {
    id: 'csrf-prevention',
    title: 'What is CSRF and how do SameSite cookies and CSRF tokens prevent it?',
    difficulty: 'Advanced',
    type: 'Conceptual',
    category: 'networking',
    topic: 'security',
    summary: 'CSRF tricks a logged-in browser into sending a state-changing request. Defend with SameSite cookies, anti-CSRF tokens and origin checks.',
    explanation: "If a user is logged into `bank.com`, a malicious site can submit a form to `bank.com/transfer`. The browser attaches the session cookie automatically, so the request is authenticated even though the user never intended it.\n\n`SameSite=Lax` or `Strict` stops cookies from being sent on most cross-site requests. A CSRF token is a random value tied to the session and required in the request body or header; an attacker cannot read it cross-origin.",
    why: "CSRF turns the browser's automatic cookie behaviour into an attack vector. It is especially dangerous for state-changing endpoints.",
    internals: "`SameSite=Lax` allows top-level GET navigations but blocks cross-site POSTs. `Strict` blocks even navigation. Double-submit cookies compare a cookie value with a header or body value. Synchronizer tokens store a secret server-side per session. Checking `Origin`/`Referer` adds defence in depth. APIs using bearer tokens in headers are generally not CSRF-vulnerable.",
    example: "A transfer form includes a hidden CSRF token. A malicious cross-site form cannot read the token, so the server rejects the request.",
    code: `Set-Cookie: sid=...; HttpOnly; Secure; SameSite=Lax

<form method="post" action="/transfer">
  <input type="hidden" name="csrf_token" value="<session-bound-random>" />
  ...
</form>

// Server: compare submitted token with session token
if (!timingSafeEqual(body.csrf_token, session.csrfToken)) {
  return res.status(403).end();
}`,
    output: "Cross-site forged requests lack a valid token and are rejected.",
    useCases: ["Cookie-based authentication.", "Admin panels and banking apps.", "Any state-changing form."],
    mistakes: ["Adding a CSRF token but not validating it.", "Using GET for state-changing operations.", "Assuming `SameSite` alone is sufficient for every browser and flow."],
    followUps: ["Does CSRF affect JWT-in-header APIs?", "What is a double-submit cookie?", "How does `SameSite=Strict` affect user experience?"],
    shortAnswer: "CSRF makes a logged-in browser send an unintended state-changing request. Prevent it with SameSite cookies, per-session CSRF tokens validated on the server, and origin checks. Never perform state changes on GET.",
    related: ['xss-prevention', 'session-vs-jwt', 'cors'],
    tags: ['csrf', 'security', 'cookies'],
  },
  {
    id: 'sql-injection',
    title: 'How does SQL injection work, and how do parameterised queries stop it?',
    difficulty: 'Intermediate',
    type: 'Conceptual',
    category: 'networking',
    topic: 'security',
    summary: 'SQL injection occurs when untrusted input is concatenated into SQL. Parameterised queries send code and data separately so input is never parsed as SQL.',
    explanation: "If an application builds a query with string concatenation, user input can alter the query structure. Entering `' OR '1'='1` in a login form can bypass authentication; `'; DROP TABLE users; --` can destroy data.\n\nParameterised queries (prepared statements) bind values to placeholders. The database parses the statement first and treats parameters as data, not code. ORMs and query builders use parameters when used correctly.",
    why: "Injection remains one of the most damaging vulnerability classes. It can expose, modify or delete entire databases and sometimes execute OS commands.",
    internals: "The database prepares a plan for the statement and binds values at execution. Some drivers emulate prepares client-side; ensure real server-side preparation where possible. Identifiers such as table and column names cannot be parameterised, so whitelist them. Stored procedures can still be vulnerable if they build dynamic SQL.",
    example: "A login query uses `WHERE email = @email AND password_hash = @hash` with bound parameters. An injection payload is treated as a literal string.",
    code: `// Vulnerable
var sql = "SELECT * FROM Users WHERE Email = '" + email + "'";
db.Query(sql);

// Safe: parameterised
var user = await db.Users
    .FirstOrDefaultAsync(u => u.Email == email);

// Safe raw ADO.NET
using var cmd = new SqlCommand(
    "SELECT Id, Email FROM Users WHERE Email = @email", conn);
cmd.Parameters.AddWithValue("@email", email);`,
    output: "The input is compared as a value and cannot change the query structure.",
    useCases: ["Login and search forms.", "Reporting filters.", "Any query built from user input."],
    mistakes: ["Using string interpolation to build SQL.", "Whitelisting sort columns with a blocklist instead of an allowlist.", "Assuming an ORM makes raw SQL safe automatically."],
    followUps: ["Can you parameterise a table name?", "What is second-order SQL injection?", "How do least-privilege database accounts help?"],
    shortAnswer: "SQL injection happens when input becomes part of the query text. Parameterised queries separate code from data, so input cannot change the statement. Never concatenate untrusted values, and allowlist identifiers such as column names.",
    related: ['xss-prevention', 'csrf-prevention', 'sql-query-optimization'],
    tags: ['sql-injection', 'security', 'databases'],
  },
]
