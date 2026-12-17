# nodejs-tutorial-hello-world

## Purpose

A minimal Node.js HTTP server built on the built-in `http` module, written as a teaching reference
for that module. It serves exactly one route, `GET /hello`, which answers `Hello world`, and it
answers every other method-and-path combination with `404 Not Found`. It logs one line per incoming
request, and it shuts down cleanly on `CTRL+C`.

The whole server lives in the single file `server.js`, so the request lifecycle can be read top to
bottom, and the project has no third-party dependencies. Both response bodies are fixed plain text.

Adding a route is one descriptor in the route table.

## Prerequisites

- Node.js 18.0.0 or newer. Check your version:

  ```bash
  node --version
  ```

  The output must be `v18.0.0` or a later release, for example `v22.24.0`.

The same floor is declared as `engines.node: ">=18.0.0"` in `package.json`, but npm does not enforce
`engines` at runtime: at most it warns, and only during an install. Checking `node --version`
yourself is what actually holds the project to that floor.

`npm` ships with Node.js, and it is used here only to launch the script. Nothing else is required
to run the server: no database, no configuration file and no other tool.

The commands in the Testing section use `curl` as their HTTP client. `curl` is not part of Node.js
and not a project dependency: nothing installs it, and there is still nothing to install.

## Installation

None beyond Node.js. The project declares zero third-party dependencies — `package.json` has no
`dependencies` and no `devDependencies` — so there is nothing to install:

- do not run `npm install` or `npm ci`; neither is needed or useful;
- there is no lockfile and no `node_modules` directory.

## Execution

From the project root, start the server in the foreground:

```bash
node server.js
```

or through the npm script:

```bash
npm start
```

`package.json` defines `scripts.start` as `node server.js`, so the two commands run the same
program. The server listens on port `3000` by default and prints the startup line
`Server listening on port 3000`. It stays in the foreground until you stop it.

Start with `node server.js` when you want to observe the exit status the Shutdown section
documents: after `CTRL+C` the server exits with status `0`. `npm start` runs the server under
npm, which spawns a shell that runs `node server.js`, so the server is npm's grandchild; npm is
the process the shell waits on, and when the script is interrupted npm reports its own wrapper's
status rather than the server's `0`.

## Testing

With the server running, open a second terminal and request the one route:

```bash
curl http://localhost:3000/hello
```

The response body is:

```text
Hello world
```

Add `-i` to see the status line and the headers as well:

```bash
curl -s -i http://localhost:3000/hello
```

```text
HTTP/1.1 200 OK
Content-Type: text/plain
Content-Length: 11

Hello world
```

Node also adds `Date`, `Connection` and `Keep-Alive` headers of its own; they are left out of the
transcripts here.

Request any other path:

```bash
curl -s -i http://localhost:3000/invalid
```

```text
HTTP/1.1 404 Not Found
Content-Type: text/plain
Content-Length: 9

Not Found
```

A route matches on method **and** path, so it is found only when both agree: `POST /hello` is not
found, just as `GET /invalid` is not. `POST /hello` returns exactly the same response as
`/invalid`:

```bash
curl -s -i -X POST http://localhost:3000/hello
```

```text
HTTP/1.1 404 Not Found
Content-Type: text/plain
Content-Length: 9

Not Found
```

The expected latency of `GET /hello` is under 10 ms. Measure it with curl's timer, after one warm-up
request:

```bash
curl -s -o /dev/null http://localhost:3000/hello
curl -s -o /dev/null -w '%{time_total}\n' http://localhost:3000/hello
```

Each reported value is a time in seconds, for example `0.001`, and stays below `0.010` on the
machine running the server.

## Expected Output

Startup line on standard output:

```text
Server listening on port 3000
```

One request log line per incoming request, in the order the requests arrive — an ISO-8601
timestamp, the HTTP method and the request path, separated by single spaces:

```text
2026-12-14T18:39:49.221Z GET /hello
2026-12-14T18:39:49.402Z GET /invalid
2026-12-14T18:39:49.611Z POST /hello
```

The line is written for every request before the route is matched, so unmatched requests are logged
too. The path logged is the pathname alone: `GET /hello?x=1` is logged as `/hello`.

Responses:

- `GET /hello` — status `200 OK`, header `Content-Type: text/plain`, header
  `Content-Length: 11`, body `Hello world`.
- every other method and path — status `404 Not Found`, header `Content-Type: text/plain`,
  header `Content-Length: 9`, body `Not Found`.

The path is compared exactly on the pathname: `/hello?x=1` matches, while `/hello/`, `/Hello` and
`/hello/index` do not.

## Shutdown

Press `CTRL+C` in the terminal running the server (this sends `SIGINT`). The server prints:

```text
Server shutting down
```

Shutdown closes the open connections, so the process exits with status `0` at once instead of
waiting for idle keep-alive clients to time out. Pressing `CTRL+C` a second time changes nothing.

## PORT Configuration

The listening port comes from the `PORT` environment variable and defaults to `3000` when the
variable is unset. Accepted values are integers between `1024` and `65535` inclusive; privileged
ports below `1024` are refused by design, and no flag, variable or argument overrides that range.

```bash
PORT=4000 node server.js
```

prints `Server listening on port 4000`, and the route is then reachable at
`http://localhost:4000/hello`.

An invalid value stops the process before any socket is bound, writes one line to standard error
and exits with status `1`. For example, `PORT=abc node server.js` prints:

```text
Invalid PORT value "abc": expected an integer between 1024 and 65535 (default 3000).
```

The same message, with the supplied value substituted, is produced for every rejected shape:
`70000` (above the range), `1023` (below it), `3000.5` (not an integer), an empty value, and
`0xBB8` (not a decimal integer).

If the port is already taken by another process, the server reports it and exits with status `1`:

```text
Port 3000 is already in use: stop the process using it or set PORT to another value between 1024 and 65535.
```

The invalid-value message is written before any socket is bound, so that path never reaches
`listen()`. A bind failure is reported only once `listen()` has attempted the bind and
raised it: the already-in-use message shown above, and, for any other bind failure such
as a permission or address failure, `Failed to start server: <error.message>`, with the
runtime's own error text in place of `<error.message>`. Every fatal message goes to standard
error, and the process exits with status `1`. A second instance that fails this way leaves
the server already listening on the port untouched.
