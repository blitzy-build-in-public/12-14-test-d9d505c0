# nodejs-tutorial-hello-world

## Purpose

A minimal Node.js HTTP server built on the built-in `http` module, written as a tutorial.
It serves one route, `GET /hello`, which answers `Hello world`, and answers every other
method-and-path combination with `Not Found`. The whole server lives in `server.js` so the
request lifecycle can be read top to bottom, and the project has no third-party dependencies.

## Prerequisites

- Node.js 18.0.0 or newer. Check your version:

  ```bash
  node --version
  ```

  The output must be `v18.0.0` or a later release, for example `v22.24.0`.

Nothing else is required: no package manager, no database, no configuration file.

## Installation

None beyond Node.js. The project declares no dependencies, so there is nothing to install:

- do not run `npm install` or `npm ci`;
- there is no lockfile and no `node_modules` directory.

## Execution

From the project root, start the server in the foreground:

```bash
node server.js
```

or, equivalently, through the npm script:

```bash
npm start
```

The server listens on port `3000` by default and prints the startup line
`Server listening on port 3000`. It stays in the foreground until you stop it.

## Testing

With the server running, open a second terminal and request the one route:

```bash
curl http://localhost:3000/hello
```

The response body is:

```text
Hello world
```

Ask for the status line and headers as well with:

```bash
curl -i http://localhost:3000/hello
```

Request any other path, or use a method other than `GET` on `/hello`, to see the 404 response:

```bash
curl http://localhost:3000/invalid
curl -X POST http://localhost:3000/hello
```

Both return the body:

```text
Not Found
```

## Expected Output

Startup line on standard output:

```text
Server listening on port 3000
```

One request log line per incoming request, written before the route is matched — an ISO-8601
timestamp, the HTTP method and the request path:

```text
2026-12-14T18:39:49.221Z GET /hello
2026-12-14T18:39:49.402Z GET /invalid
2026-12-14T18:39:49.611Z POST /hello
```

Responses:

- `GET /hello` — status `200 OK`, header `Content-Type: text/plain`, header
  `Content-Length: 11`, body `Hello world`.
- every other method and path — status `404 Not Found`, header `Content-Type: text/plain`,
  header `Content-Length: 9`, body `Not Found`.

## Shutdown

Press `CTRL+C` in the terminal running the server (this sends `SIGINT`). The server prints:

```text
Server shutting down
```

It then closes its connections and exits with status `0`. A second `CTRL+C` is ignored.

## PORT Configuration

The listening port comes from the `PORT` environment variable and defaults to `3000`. It must be
an integer between `1024` and `65535` inclusive; privileged ports below `1024` are refused.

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

If the port is already taken by another process, the server reports it and exits with status `1`:

```text
Port 3000 is already in use: stop the process using it or set PORT to another value between 1024 and 65535.
```
