# 1. Executive Summary

## 1.1 Project Overview

A single-file Node.js HTTP tutorial server built on the built-in `http` module. It serves one route — `GET /hello`, answered with `Hello world` — and answers every other method-and-path combination with a 404 `Not Found`. It writes one ISO-8601 line per request before routing, takes its port from `PORT` with a `3000` default and an actionable rejection outside 1024–65535, reports bind failures in plain language with exit status 1, and shuts down on CTRL+C with one line and exit status 0. Its users are developers learning the `http` module; the whole request lifecycle reads top to bottom in 182 lines, with no dependency, no build step and no test framework.

## 1.2 Completion Status

45 hours completed out of 46 total hours = **97.8% complete**. The outstanding hour is the CONNECT gap in 1.4.

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'pie1': '#5B39F3', 'pie2': '#FFFFFF', 'pieStrokeColor': '#B23AF2', 'pieOuterStrokeColor': '#B23AF2'}}}%%
pie title Project Completion — 97.8% Complete
    "Completed Work (45h)" : 45
    "Remaining Work (1h)" : 1
```

| Metric | Value |
|---|---|
| Total Hours | 46 |
| Completed Hours (Baseline: Human with agentic-assist) | 45 |
| Remaining Hours | 1 |
| AAP-Scoped Completion | 97.8% |

## 1.3 Key Accomplishments

- ✅ `GET /hello` answers `200`, `Content-Type: text/plain`, `Content-Length: 11`, body `Hello world`, on the default port and on any override.
- ✅ Every method and path the handler receives reaches the 404 contract; routing keys on method and pathname, so `/hello?x=1` matches while `/hello/` does not.
- ✅ One ISO-8601 line per request, written before matching, so unmatched and unparsable requests are logged too.
- ✅ `PORT` resolution, bind-failure reporting and CTRL+C shutdown each produce the specified message, exit status and prompt exit.
- ✅ Three dependency-free files, one module load, seven manifest fields exactly, and an eight-section runbook whose every command and literal is one the code produces.

## 1.4 Critical Unresolved Issues

One of the 46 scoped requirements is still partially open (FR-2, first row below); the other three items are accepted limitations of the delivered behaviour rather than outstanding requirements.

| Issue | Impact | Owner | ETA |
|---|---|---|---|
| CONNECT reaches no 404: Node emits `connect` rather than `request`, so a tunnel is closed with no response and no log line (FR-2 partially met, 1 h to close) | The "any method → 404" contract is unmet for tunnelling clients only | Maintainer | Before the next release |
| A stdout sink that cannot accept a byte (e.g. a full filesystem) terminates the process: the non-EPIPE branch rethrows at `server.js:111` and the exit is 1 with a stack on stderr | The service dies where the log destination fails; accepted because operational hardening is out of scope | Maintainer | Decision pending |
| With the stdout consumer gone the service keeps serving but the per-request line is silently lost, with no operator signal | Audit visibility ends without an error while requests are still answered | Maintainer | Accepted trade-off |
| Execution on Node.js 18.0.0 is unproven; the floor rests on API-baseline inspection and `engines.node` is advisory | A maintainer may believe the floor is tested when only its API surface is | Maintainer | Before publishing the floor as tested |

## 1.5 Access Issues

No access issues identified. The server needs no credential, token or external service, and `PORT` is its only configuration input.

## 1.6 Recommended Next Steps

1. **[High]** Answer CONNECT for every method, then re-run the routing matrix.
2. **[High]** Run the Section 3 battery once on Node.js 18.x before publishing the floor as tested.
3. **[Medium]** Decide the console-sink guard question and record the decision.
4. **[Medium]** Keep the listener on loopback; add access control if it must be reachable.
5. **[Medium]** Adopt the Section 3 battery as the regression baseline.

# 2. Project Hours Breakdown

## 2.1 Completed Work Detail

| Component | Hours | Description |
|---|---|---|
| Manifest and package wiring | 1 | The seven fields exactly as specified, `scripts.start` resolving to `server.js`, `engines.node` at `>=18.0.0`, and no dependency, `type` or `scripts.test` key (`package.json`). |
| Module constants and shared state | 1 | Six contract literals as the single source for the header value, both bodies, the default port and the port bounds, beside the `shuttingDown` flag and the tracked-socket set (`server.js:7-17`). |
| Port resolution and configuration failure path | 4 | Decimal-integer validation over 1024–65535, default 3000, and the actionable rejection that exits 1 on stderr before any socket exists; ten rejected shapes verified (`server.js:20-37`, `121-127`). |
| Request logging and console surface | 3 | One ISO-8601 timestamp, method and pathname line per request, written before route matching, with the query string excluded (`server.js:40-42`, `77`). |
| Response framing and helper | 2 | One `writeHead` setting `Content-Type: text/plain` and a computed `Content-Length`, then the body, so every response is fixed-length rather than chunked (`server.js:45-52`). |
| Route table, handlers and request pipeline | 6 | The `GET /hello` descriptor, both handlers, the guarded pathname extraction and the method-and-pathname matcher with its 404 fallback (`server.js:54-89`). |
| Server assembly, bind-failure handling and post-listen error path | 5 | `http.createServer` with the connection tracker, the `error` listener attached before `listen()`, the `EADDRINUSE` and generic branches, and the post-listen branch that stops serving in a state it declares failed (`server.js:92-105`, `133-161`). |
| SIGINT shutdown and socket drain | 4 | The one-shot flag, the single shutdown line, `close()` with the exit from its callback, and the destroy loop outside it, plus the guard that releases a socket arriving after the loop (`server.js:95-102`, `167-180`). |
| Request-path robustness for parser-rejected targets | 3 | The guard around the URL-global extraction and the fall-through to the 404 contract, so no request target can terminate the process or write internals to stderr (`server.js:69-77`). |
| Console-sink robustness | 2 | EPIPE-tolerant handlers on both console streams inside `start()`, so a vanished log consumer cannot take the service with it (`server.js:109-119`). |
| Runbook | 6 | Eight sections — purpose, prerequisites, installation, execution, testing, expected output, shutdown and `PORT` configuration — each quoting the literals the code emits, including the exit-status difference between the two start commands. |
| Gate-set execution and reporting | 6 | F1–F7, P1–P3, C1–C3 and D1–D3 exercised against a running server with the constraint audit, and the five items the specification leaves unproven reported as unproven. |
| Code quality, comment policy and style pass | 2 | Purpose-reflecting names, one responsibility line per function, exactly three designated inline comments, consistent formatting and no dead code across all three files. |
| **Total** | **45** | |

## 2.2 Remaining Work Detail

| Category | Hours | Priority |
|---|---|---|
| Catch-all completeness — answer CONNECT so FR-2 holds for every method, then re-run the routing matrix | 1 | High |
| **Total** | **1** | |

## 2.3 Hours Basis

Completed hours are the delivered work that the requirements and their gates can be traced to; remaining hours are the single requirement still not met in its own wording. Total project hours are therefore 46, of which 45 are complete. Confidence is high on the manifest, configuration, routing, shutdown, runbook and gate items, whose acceptance is a byte-for-byte comparison or a measured exit status; medium on the two robustness items, whose scope widened while the request path was being exercised.

Path-to-production work adds nothing to the total: the deliverable is run from a developer workstation, the repository carries no dependency, container, pipeline or environment file, and the specification excludes operational hardening by name.

# 3. Test Results

The project ships no automated suite: the specification's gates are curl and console observations, and a test framework is excluded by name. The battery below is that gate set, executed against the delivered tree on Node v22.24.0 with `curl` 8.18.0 — **129 checks in seven batteries, 0 failures**. No coverage tool ships or may be added, so no coverage percentage exists for any row.

| Area / Category | Framework | Tests | Passed | Failed | Coverage | What This Proves |
|---|---|---|---|---|---|---|
| Build, manifest, tree and code constraints | `node --check` plus shell assertions | 32 | 32 | 0 | Not measured — no coverage tooling ships | The tree is exactly three files, the manifest is the seven specified fields and no more, `http` is the only module load, and the comment, style and placeholder rules hold on the delivered source |
| Live server: contracts, routing, logging, lifecycle, performance | curl, raw TCP sockets, process inspection | 45 | 45 | 0 | Not measured | Both response contracts hold byte-exact, the routing matrix and pathname rules behave as specified, one log line is written per request in arrival order, nine parser-rejected targets are answered 404 with the server alive, latency stays under 10 ms in 20 of 20 samples, 50 concurrent requests all return 200, memory plateaus across five 200-request batches, CTRL+C exits 0 with one shutdown line, and a second instance exits 1 with the exact bind message |
| Configuration and process lifecycle | shell plus curl | 26 | 26 | 0 | Not measured | The port override serves on its own port, ten rejected `PORT` shapes each exit 1 with the substituted literal and no socket, nothing is ever bound to port 80, two signals still produce one shutdown line, and `npm start` launches a serving server whose node child exits 0 on a signal |
| Default-port flow, end to end | shell in an isolated network namespace | 9 | 9 | 0 | Not measured | With `PORT` unset the server binds 3000, prints its startup line, answers `Hello world` over `localhost` and `127.0.0.1`, answers the 404 contract for `/invalid` and `POST /hello`, and exits 0 with one shutdown line |
| Generic bind failure under a restricted port floor | `setpriv` plus shell | 4 | 4 | 0 | Not measured | A failure that is not `EADDRINUSE` reports `Failed to start server: <error.message>` on stderr with exit 1, empty stdout and no stack frames |
| Console-sink robustness | shell pipelines | 7 | 7 | 0 | Not measured | The startup line survives a consumer that closes the pipe, six further requests still return 200 with nothing on stderr, a fatal message survives a piped stderr with exit 1, and a fatal path writes no stdout |
| Post-listen runtime error handling | Node preload harness plus curl | 6 | 6 | 0 | Not measured | An error arriving after a successful listen reports the runtime's own message three times, prints no startup-failure literal, prints no shutdown line, writes no stack, exits 1 and releases the port |

**Not Covered.** The following capabilities are delivered but are not exercised by any check that can pass, and each is worth a human look before release:

- **CONNECT.** It is observed to receive a closed socket rather than the 404 contract; no passing check covers it, and it is the one requirement still partially open.
- **The non-EPIPE branch of the stderr handler.** Only an unwritable stdout was induced (see the row below); a non-EPIPE error on stderr was never produced, so that branch is verified by reading alone.
- **A stdout sink that cannot accept a byte.** Observed behaviour, not a passing check: with stdout on a full filesystem the process exits 1 with an uncaught throw at `server.js:111` and a 21-line stack on stderr.
- **Execution on Node.js 18.x.** Every measurement in this section was taken on v22.24.0; the 18.0.0 floor is an API-surface claim that has never been run.
- **Leak-freedom and sustained saturation.** Memory was sampled at batch granularity over 1,000 requests and concurrency at a 25-way, 50-request burst; a heap profile and a sustained-saturation run would need tooling the project excludes.
- **Runbook onboarding away from this host.** The documented flow was followed on a machine with `curl` and direct network access; a shell without `curl` or behind a proxy is untested.

Everything else the deliverable claims — both contracts, every console message and its stream, every exit status, every manifest field, every documented command — is covered by a check listed above that was executed and passed.

# 4. Runtime Validation & UI Verification

The product has no graphical or terminal interface: its only human-facing surface is the console, and every flow below was driven against a running process on the delivered tree.

- ✅ **Startup** — `node server.js` and `npm start` both print `Server listening on port <port>`; the default `3000` and an override port both bind and serve.
- ✅ **`GET /hello`** — `200`, `Content-Type: text/plain`, `Content-Length: 11`, body `Hello world`, over `localhost` and `127.0.0.1`, with the `Date`, `Connection` and `Keep-Alive` headers Node adds.
- ✅ **Catch-all 404** — `/invalid`, `/hello/`, `/Hello`, `/hello/index`, `/` and every non-`GET` method on `/hello` return `404` / `Not Found` / `Content-Length: 9`, and the request path is never echoed.
- ✅ **Request logging** — one `2026-12-17T18:47:19.597Z GET /hello`-shaped line per request, in arrival order, before matching; `GET /hello?x=1` is logged as `/hello`.
- ✅ **Configuration and bind failures** — the override prints its own port and serves; ten rejected values exit 1 on stderr with the substituted literal and nothing bound; a held port and a permission failure report the two fixed messages with exit 1 while an incumbent keeps serving.
- ✅ **Shutdown** — CTRL+C produces exactly one `Server shutting down` as the last line, exit status 0 and a released port, with an idle keep-alive client attached and with a second signal in flight.
- ✅ **`npm start`** — the process tree is `npm start` → `sh -c node server.js` → `node server.js`; a signal to the node child yields one shutdown line and npm's status 0, while a terminal CTRL+C yields npm's own 130 that the runbook documents.
- ⚠ **Post-listen runtime error** — driven with an injected accept failure rather than a real descriptor exhaustion: three plain stderr lines, exit 1, no startup literal, no stack, port released.
- ⚠ **CONNECT** — answered with a closed socket rather than the 404 contract, and no log line is written.
- ❌ **A stdout sink that cannot accept a byte** — with stdout on a full filesystem the first log write throws at `server.js:111`, the process exits 1 and a 21-line stack reaches stderr.

**Never exercised at runtime:** execution on Node.js 18.x (every flow above ran on v22.24.0); the non-EPIPE branch of the stderr handler; a heap-profiled leak measurement; sustained saturation beyond a 25-way burst; and any browser, screenshot or accessibility check, for which there is no page, component or asset to load.

# 5. Compliance & Quality Review

## 5.1 Compliance Matrix

| Deliverable | Benchmark | Status | Progress |
|---|---|---|---|
| Route contracts — `GET /hello` and the catch-all (FR-1, FR-2, IR-1, IR-2, IR-5) | Contract fidelity: exact status, header value, body, never reflecting input | ⚠ Pass with one gap | 90% — CONNECT reaches no 404 |
| Response framing and hygiene (IR-3, IR-4, NF-7) | Fixed-length framing, `text/plain` with no charset, no internals in any response | ✅ Pass | 100% |
| Console surface (FR-3, FR-4, IR-7, the four fixed literals) | Wording, stream and cardinality exactly as specified | ✅ Pass | 100% |
| Configuration (FR-5, IR-6, C1–C3) | Default, range, actionable rejection before any socket, no privileged-port bypass | ✅ Pass | 100% |
| Bind failures (FR-6, F7) | `EADDRINUSE` and generic branches actionable, exit 1, incumbent untouched | ✅ Pass | 100% |
| Shutdown (FR-7, IR-9, F6) | One line, sockets released, exit 0, idempotent under repeated signals | ✅ Pass | 100% |
| Manifest (FR-8, D2) | Exactly seven fields, no dependency, `type` or `test` key | ✅ Pass | 100% |
| Runbook (FR-9, D1, D3) | Eight sections in order, every documented command and literal reproduced | ✅ Pass | 100% |
| Performance and stability (NF-1, NF-2, NF-3, P1–P3) | Latency, concurrency and memory measured with the specified recipes | ✅ Pass | 100% |
| Zero dependencies and single file (NF-4, NF-5) | One module load, no install step, no lockfile, no second source file | ✅ Pass | 100% |
| Runtime baseline (NF-6) | No API newer than Node 18.0.0; floor declared and documented | ✅ Pass | 100% |
| Code quality and comment policy (§0.13) | Purpose-reflecting names, one responsibility line per function, three inline comments, no dead code | ✅ Pass | 100% |

## 5.2 AAP & Rule Divergences and Gaps

Every departure from the specification is listed below. No user-specified rules exist for this project, so no rule departure can arise; each row is a departure from the Agent Action Plan, and none was requested by a higher authority.

| What the AAP/Rule Required | What Was Delivered Instead | Why It Diverged | Impact | Remediation |
|---|---|---|---|---|
| §0.7.1 point 1 quotes the pathname extraction as one line: `const { pathname } = new URL(req.url, 'http://localhost');` | The same URL-global extraction written as a guard, `let pathname; try { ({ pathname } = new URL(...)); } catch { pathname = null; }`, with the raw request target logged when no pathname exists (`server.js:69-77`) | The specification says nothing about request targets the WHATWG parser rejects, and an unguarded parse terminated the process on a single unauthenticated request | No effect on routing or on any gate; one class of log line — for parser-rejected targets — carries the raw target and therefore does not lead with `/` | None required; a maintainer extending the runbook should note that format |
| §0.7.1 point 3 illustrates the fatal branch with `process.exit(1)` | Both pre-listen fatal paths use `process.exitCode = 1; return;` (`server.js:125-126`, `155-156`) | An immediate exit can discard a pending write to a piped stderr, losing the actionable message while the status stays correct | Exit status, stream and message are unchanged and were observed on every fatal gate; a post-listen error now drains the loop with status 1 instead of exiting at once | None required |
| §0.7.1 lists twelve components and §0.9.2 excludes operational hardening | Two EPIPE-tolerant `error` handlers on `process.stdout` and `process.stderr` were added inside `start()`, and a non-EPIPE error is rethrown (`server.js:109-119`) | A log consumer that closed its end of the pipe killed the whole service, making the per-request line a single point of failure | The service survives a vanished consumer, but logging then stops silently and a sink that cannot accept a byte still terminates the process with an uncaught throw | A maintainer must decide whether to guard the sink; the specification excludes the hardening, so no work is owed |
| §0.7.1 point 4 fixes the close-then-destroy order; the specification does not describe a connection arriving during shutdown | A guard in the `'connection'` listener destroys a socket that arrives once shutdown has begun (`server.js:99-101`), and the responsibility line says so | A socket accepted just before `close()` could escape the synchronous destroy loop and hold the close callback for the keep-alive timeout or longer | None — the specified order is unchanged and both orderings now end in `socket.destroy()`; measured exit stays in milliseconds | None required |
| FR-7 and gate F6 imply the shell observes exit status 0 after CTRL+C | Exit 0 is the node process's; through the documented `npm start` the shell observes npm's own 130, because npm runs the script under a shell and the server is its grandchild | npm's wrapper reports its own status for an interrupted script; the server's own exit is 0 either way | F6's "the shell prints 0" holds only for `node server.js`; the runbook states the difference and directs the reader to the direct command | None required; scripted callers should launch `node server.js` |
| FR-2: every other method-and-path combination returns 404 | Every combination Node delivers to the request handler does; `CONNECT` is answered by a closed socket and writes no log line | Node's HTTP server routes `CONNECT` to its own `connect` event, so the handler never runs; answering it would need a component the specification's component list does not contain | The one requirement still partially met: tunnelling clients see a reset rather than `Not Found` | Add a `connect` handler and re-run the routing matrix — the 1 hour of remaining work |
| §0.7.2 states that Node "normalises [the method] to upper case" | The comparison is case-sensitive as intended, but Node's parser rejects a lowercase method token with `400` before the handler runs | The specification's parenthetical is inaccurate about the runtime | None observable: only `GET /hello` matches either way, and the 400 is parser behaviour outside both contracts | None required; do not reuse that parenthetical in later documentation |

**The catch-all gap (blocks the last requirement).** Everything in the deliverable answers through two contracts, and one method escapes them. `server.js:92-105` registers a `request` handler, and Node's HTTP server hands a `CONNECT` request to its own `connect` event instead, so a tunnelling client receives a closed socket: no status, no body and, because `logRequest` is only reached from `handleRequest`, no log line (`server.js:77`). The gap is observable in a single raw-socket request and it does not disturb any other route. Closing it means adding a `connect` listener beside the connection tracker — a component the specification's list of twelve does not contain — or recording the limitation in the runbook's Testing section. Either choice needs a decision, and the one hour in Section 2.2 is priced for the first.

**The console sinks (needs a decision).** The handlers at `server.js:109-119` keep the service alive when the process reading its stdout disappears, which is why the per-request line is no longer a single point of failure. The same handlers rethrow anything that is not `EPIPE`, so a full log filesystem ends the process: with stdout on a full filesystem the first write throws at `server.js:111`, the exit status is 1, and a 21-line stack naming the file's absolute path reaches stderr. Operational hardening is excluded by §0.9.2, and a guard would need a decision about what the server should do when it can no longer log — buffer, drop the line silently, or exit deliberately with a single message. Nothing in the requirements obliges that work, which is why it sits in Section 1.4 rather than in the remaining hours.

# 6. Risk Assessment

| Risk | Category | Severity | Probability | Mitigation | Status |
|---|---|---|---|---|---|
| A stdout destination that cannot accept a byte ends the process with an uncaught throw at `server.js:111` (`ENOSPC` reproduced with stdout on `/dev/full`) | Technical | Medium | Low | Write stdout to a file with headroom, or onto a sink that cannot fail; a guard would need a decision about behaviour when logging is impossible | Open — accepted |
| Losing the stdout consumer stops per-request logging silently while the service keeps answering | Operational | Low | Low | Supervise the sink and alert when it disappears; send stdout to a file or a collector rather than a short-lived pipeline | Open — accepted |
| The listener binds every interface with no authentication, authorization, rate limiting or TLS | Security | Medium | Medium if moved off loopback | Keep it on a workstation or loopback, or front it with a proxy that carries access control and TLS | Open — by design |
| Request bodies are never read, so each open connection can push up to the client's body size into resident memory (measured ~88 MB after a body flood) | Security | Low | Low on loopback | Do not expose the listener beyond the workstation; a body or header cap would change a fixed requirement | Open — inherent to the never-read-body rule |
| `CONNECT` receives no 404 and writes no log line | Technical | Low | Low | Answer it with a `connect` handler, or record the limitation in the runbook | Open — the 1 hour in Section 2.2 |
| Execution on Node.js 18.0.0 is unproven and `engines.node` is advisory, so the declared floor depends on the reader checking `node --version` | Integration | Medium | Low | Run the Section 3 battery once on an 18.x runtime before publishing the floor as tested | Open |
| `npm start` reports npm's own wrapper status (130) rather than the server's 0 when interrupted at a terminal | Integration | Low | Low | Launch `node server.js` in anything scripted, as the runbook advises | Mitigated — documented |
| No automated suite, coverage measurement or pipeline exists, so regression safety rests on the manual battery in Section 3 | Operational | Medium | Medium over time | Re-run the Section 3 battery after any change to `server.js` or `package.json` | Open — by design |

# 7. Visual Project Status

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'pie1': '#5B39F3', 'pie2': '#FFFFFF', 'pieStrokeColor': '#B23AF2', 'pieOuterStrokeColor': '#B23AF2'}}}%%
pie title Project Hours Breakdown
    "Completed Work (45h)" : 45
    "Remaining Work (1h)" : 1
```

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'pie1': '#B23AF2', 'pie2': '#A8FDD9', 'pieStrokeColor': '#B23AF2', 'pieOuterStrokeColor': '#B23AF2'}}}%%
pie title Open Actions by Priority
    "High priority (2 actions)" : 2
    "Medium priority (3 actions)" : 3
```

| Status | Hours / Count |
|---|---|
| Completed work | 45 h |
| Remaining work | 1 h |
| Total project hours | 46 h |
| Completion | 97.8% |
| Scoped requirements met | 45 of 46 |
| Open actions in Section 1.6 | 5 (2 High, 3 Medium) |

# 8. Summary & Recommendations

The project is delivered at **97.8% of its scoped work** — 45 of 46 hours — and it is a finished teaching artifact rather than a prototype: three files, no dependency, no build step, and a server whose every documented behaviour was reproduced against a running process. Both response contracts, the four console messages, the three exit statuses, the seven manifest fields and the eight runbook sections hold byte for byte, and the 129-check battery in Section 3 passed without a failure on the delivered tree.

What remains is narrow and known. One requirement is partially met: `CONNECT` is answered by a closed socket rather than the 404 contract, because Node routes that method away from the request handler; one hour answers it with a `connect` listener beside the connection tracker. Three further items are accepted rather than outstanding — a stdout destination that cannot accept a byte ends the process, a vanished log consumer stops logging silently, and the 18.0.0 floor rests on API inspection rather than a run — and each is a decision for the maintainer, not work the requirements owe.

The critical path to production is short because there is no production surface to build: run the battery once on an 18.x runtime, decide the console-sink question, and keep the listener where it is designed to live — a workstation or loopback. If the tutorial is ever put behind a network boundary, access control, TLS and a request-size cap belong in front of it, since the server binds every interface and never reads a body.

Success metrics for this deliverable are all observed: `GET /hello` inside 10 ms in 20 of 20 samples and 50 concurrent requests answered 200; resident memory flat across five 200-request batches and a healthy server after 1,000 requests; CTRL+C exiting 0 in milliseconds with one shutdown line, with and without idle keep-alive clients; every rejected port shape exiting 1 with the exact message and no socket bound; nine parser-rejected request targets answered 404 with the server still serving.

**Production-readiness assessment: READY as the artifact it claims to be.** In the sense the specification defines — finished, non-placeholder code with no stub, no TODO and no unreachable branch — the deliverable is complete and behaves as documented. It is not operationally hardened, and it was never meant to be: clustering, supervision, structured logging, containers, pipelines, authentication and hardening are excluded by name. A reader adopting it as a teaching reference can rely on it today; a reader deploying it anywhere beyond a workstation should treat Section 6 as the list to work through first.

# 9. Development Guide

## System Prerequisites

- **Node.js 18.0.0 or newer.** Verification ran on v22.24.0; `engines.node` declares `>=18.0.0` but npm does not enforce it, so check the runtime yourself:

```bash
node --version
```

- **npm**, which ships with Node.js and is used only to launch the script.
- **curl**, used by the commands below to exercise the server. It is not a Node.js component and not a project dependency; nothing installs it.
- No database, no configuration file, no environment file, no compiler and no container runtime.

## Environment Setup

There is no setup step. The repository root holds three files and nothing else:

```text
server.js      the entire HTTP server
package.json   the seven manifest fields
README.md      the runbook
```

No environment variable is required. `PORT` is the only variable the program reads, it is optional, and it can be passed inline on the command line. There are no credentials, secrets, certificates or service endpoints to configure.

## Dependency Installation

None. Do not run `npm install` or `npm ci` — neither is needed or useful, and there is no lockfile to honour and no `node_modules` directory to create. `package.json` declares no `dependencies` and no `devDependencies`, and `http` is the only module the program loads.

## Application Startup

From the project root, start the server in the foreground:

```bash
node server.js
```

Expected output, and nothing else:

```text
Server listening on port 3000
```

The same program can be started through the npm script:

```bash
npm start
```

npm prints its own banner lines before the server's line. To run on another port, pass `PORT` inline (values must be integers between 1024 and 65535):

```bash
PORT=4000 node server.js
```

```text
Server listening on port 4000
```

## Verification Steps

With the server running, open a second shell. `GET /hello`:

```bash
curl -s -i http://localhost:3000/hello
```

```text
HTTP/1.1 200 OK
Content-Type: text/plain
Content-Length: 11

Hello world
```

Node also adds `Date`, `Connection: Keep-Alive` and `Keep-Alive: timeout=5`; they are omitted above. Any other path:

```bash
curl -s -i http://localhost:3000/invalid
```

```text
HTTP/1.1 404 Not Found
Content-Type: text/plain
Content-Length: 9

Not Found
```

A wrong method on the right path is also a 404, byte-identical to the response above:

```bash
curl -s -i -X POST http://localhost:3000/hello
```

Measure latency with one warm-up request first:

```bash
curl -s -o /dev/null http://localhost:3000/hello
curl -s -o /dev/null -w '%{time_total}\n' http://localhost:3000/hello
```

The reported figure is in seconds and stays below `0.010`; `0.001022` was observed. Check the request log in the server's own shell — one line per request, in arrival order:

```text
2026-12-17T18:47:19.597Z GET /hello
2026-12-17T18:47:19.606Z GET /hello
2026-12-17T18:47:19.620Z POST /hello
```

Check the configuration and failure paths in separate one-shot commands:

```bash
PORT=abc node server.js; echo "exit=$?"
```

```text
Invalid PORT value "abc": expected an integer between 1024 and 65535 (default 3000).
exit=1
```

```bash
PORT=70000 node server.js; echo "exit=$?"     # above the ceiling, same message with its own value
PORT=1023 node server.js; echo "exit=$?"      # below the floor
PORT=0xBB8 node server.js; echo "exit=$?"     # not a decimal integer
```

To see the bind-failure path, hold the port with a first instance and start a second in another shell:

```bash
node server.js            # shell 1, leave running
node server.js; echo "exit=$?"   # shell 2
```

```text
Port 3000 is already in use: stop the process using it or set PORT to another value between 1024 and 65535.
exit=1
```

## Shutdown

Press `CTRL+C` in the shell running the server, or send the signal by pid:

```bash
kill -INT <node pid>
```

Expected: one `Server shutting down` line on standard output, then exit status `0`.

```text
Server listening on port 3000
2026-12-17T18:47:19.597Z GET /hello
Server shutting down
```

A second `CTRL+C` changes nothing: the process is already gone, and if a repeat signal does arrive it does not re-enter the shutdown path or print the line twice. Under `npm start` the server is npm's grandchild (`npm start` → `sh -c node server.js` → `node server.js`), so a terminal `CTRL+C` makes the shell observe npm's own status `130` while the server still logs its shutdown line — use `node server.js` whenever the exit status matters.

## Troubleshooting

- **`Error: listen EADDRINUSE`, exit 1** — another process holds the port. Stop it, or start with `PORT=4001 node server.js`. Under `npm start` on a shared machine, pass `PORT` inline as well.
- **`Invalid PORT value "…": expected an integer between 1024 and 65535 (default 3000).`, exit 1** — the value is empty, signed, fractional, hexadecimal, below 1024 or above 65535. Nothing was bound; the server never reached `listen()`.
- **`Failed to start server: listen EACCES: …`, exit 1** — the runtime was not permitted to bind that port, as happens for a non-root user under a restricted unprivileged-port floor. Choose a port the account may bind.
- **The shell reports `130` instead of `0` after `CTRL+C`** — the server was started through `npm start`. Start it with `node server.js` when a script or a test asserts the exit status.
- **The server keeps serving but no log lines appear** — the process reading its stdout has closed, for example `node server.js | head -1`. The service is deliberately kept alive; run it with stdout on a file or the terminal.
- **The process dies with a stack on stderr naming a write error** — the stdout destination could not accept a byte (a full filesystem, or a read-only sink). Point stdout at a destination with space; the delivered code does not guard that case.
- **`curl: command not found`** — the Testing section's commands need curl; install it in your shell or substitute any HTTP client and expect the same headers and bodies.
- **`npm start` prints extra lines before the startup line** — npm's own banner precedes the server output; assert on the `Server listening on port` line, not on the first line of npm's stdout.

# 10. Appendices

## A. Command Reference

| Purpose | Command |
|---|---|
| Check the runtime | `node --version` |
| Syntax-check the server | `node --check server.js` |
| Start on the default port | `node server.js` |
| Start on another port | `PORT=4000 node server.js` |
| Start through npm | `npm start` |
| The one route | `curl -s -i http://localhost:3000/hello` |
| The catch-all, by path | `curl -s -i http://localhost:3000/invalid` |
| The catch-all, by method | `curl -s -i -X POST http://localhost:3000/hello` |
| Latency | `curl -s -o /dev/null -w '%{time_total}\n' http://localhost:3000/hello` |
| Stop cleanly | `kill -INT <node pid>` or `CTRL+C` |
| Constraint audit | `grep -nE "require\(|eval\(|new Function|import " server.js` |
| Manifest tuple | `node -e "const p=require('./package.json');console.log(JSON.stringify([p.name,p.version,p.description,p.main,p.scripts.start,p.engines.node,p.keywords]))"` |

## B. Port Reference

| Port | Use |
|---|---|
| `3000` | Default listening port when `PORT` is unset |
| `1024`–`65535` | The only accepted range; every other value is rejected before a socket is bound |
| `80` | Explicitly refused — the range check makes privileged ports unreachable, and there is no override |

## C. Key File Locations

| File | Contents |
|---|---|
| `server.js` | The whole application, in file order: header comment and single `require`; six contract literals with the `shuttingDown` flag and tracked-socket set (`1-17`); `resolvePort`, `logRequest`, `sendText` (`20-52`); the route table (`54`); `handleHello`, `handleNotFound`, `handleRequest` (`57-89`); `createServer` (`92-105`); `start` (`108-164`); `shutdown` (`167-180`); the single `start()` call (`182`) |
| `package.json` | The seven manifest fields and nothing else |
| `README.md` | Purpose, prerequisites, installation, execution, testing, expected output, shutdown and `PORT` configuration |

## D. Technology Versions

| Component | Version used for verification | Constraint |
|---|---|---|
| Node.js | v22.24.0 | `engines.node: ">=18.0.0"`; no API newer than 18.0.0 is used |
| npm | 11.21.3 | Used only to launch `scripts.start` |
| curl | 8.18.0 | The HTTP client the runbook's Testing section uses |
| Built-in modules | `http` only | Any second module load would breach the zero-dependency rule |

## E. Environment Variable Reference

| Variable | Required | Values | Default | On violation |
|---|---|---|---|---|
| `PORT` | No | Decimal integer 1024–65535 | `3000` | `Invalid PORT value "<raw>": expected an integer between 1024 and 65535 (default 3000).` on stderr, exit 1, nothing bound |

No other variable, secret or credential is read. `HOST` is not read: the server binds all interfaces by design.

## F. Developer Tools Guide

- **`node --check server.js`** is the only build step: there is nothing to compile, bundle or transpile, and no linter, formatter or type-checker ships or may be added.
- **The constraint audit** (`grep -nE "require\(|eval\(|new Function|import " server.js`) must print exactly one line, `5:const http = require('http');`. A second match means a dependency or dynamic evaluation has entered the file.
- **Reading the source** is the intended workflow: `server.js` is 182 lines with one responsibility comment per function and exactly three inline comments — the explicit `Content-Length` (`46`), the discarded query string (`68`) and the error listener that must precede `listen()` (`132`).
- **Adding a route** is one descriptor in the table at `54` plus a handler; nothing else changes and no framework is needed.
- **Regression practice:** no automated suite exists, so re-run the battery described in Section 3 after any change — both contracts, the routing matrix, the ten rejected port shapes, the bind-failure pair, CTRL+C, and the concurrency and memory recipes.

## G. Glossary

| Term | Meaning |
|---|---|
| Contract literal | A value the specification fixes exactly: both bodies, the header value, the default port, the port bounds, and the four console messages |
| Catch-all | The single fallback that answers every request the route table does not match, with `404` and `Not Found` |
| Pathname | The path portion of the request target, with the query string discarded, which is what the route table compares |
| Tracked socket | A connection kept in a `Set` so shutdown can destroy it deterministically instead of waiting for idle timeouts |
| Drain guard | The check that destroys a socket which arrives after shutdown has already begun, so the close callback can fire |
| Fixed-length response | A response whose `Content-Length` the application states, rather than one framed by chunked transfer encoding |
| Post-listen error | A server error that arrives after a successful `listen()`; it stops serving and exits non-zero with the runtime's own message |
