// Node.js HTTP tutorial server: GET /hello answers "Hello world" and every other
// method-and-path combination answers "Not Found". Single file, CommonJS; the only
// module loaded is Node's built-in http module.

'use strict';

const http = require('http');

// Contract literals: every response value and console line is derived from these.
const DEFAULT_PORT = 3000;
const PORT_MIN = 1024;
const PORT_MAX = 65535;
const CONTENT_TYPE = 'text/plain';
const HELLO_BODY = 'Hello world';
const NOT_FOUND_BODY = 'Not Found';

// Set once by shutdown, so a second CTRL+C is a no-op.
let shuttingDown = false;

// Live sockets, so shutdown can release the keep-alive connections server.close() waits on.
const connections = new Set();

// Validates the PORT input and resolves the port to bind: { port } or { error }.
function resolvePort(rawValue) {
  if (rawValue === undefined) {
    return { port: DEFAULT_PORT };
  }

  const isDecimalInteger = /^[0-9]+$/.test(rawValue);
  const port = Number(rawValue);

  if (!isDecimalInteger || port < PORT_MIN || port > PORT_MAX) {
    return {
      error:
        `Invalid PORT value "${rawValue}": expected an integer between ` +
        `${PORT_MIN} and ${PORT_MAX} (default ${DEFAULT_PORT}).`,
    };
  }

  return { port };
}

// Writes the one request log line: ISO-8601 timestamp, HTTP method and request path.
function logRequest(method, pathname) {
  console.log(`${new Date().toISOString()} ${method} ${pathname}`);
}

// Writes one plain-text response with a fixed-length body.
function sendText(res, statusCode, body) {
  // Content-Length is set explicitly, so the response is fixed-length instead of chunked.
  res.writeHead(statusCode, {
    'Content-Type': CONTENT_TYPE,
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

// The route table: a request matches only when both method and path are equal.
const routes = [{ method: 'GET', path: '/hello', handler: handleHello }];

// Serves the single matched route.
function handleHello(req, res) {
  sendText(res, 200, HELLO_BODY);
}

// Serves every unmatched request, whatever its method or path.
function handleNotFound(req, res) {
  sendText(res, 404, NOT_FOUND_BODY);
}

// The request pipeline: extract the pathname, log, match against the route table, dispatch.
function handleRequest(req, res) {
  // Only the pathname is compared, so the query string is discarded here.
  const { pathname } = new URL(req.url, 'http://localhost');
  logRequest(req.method, pathname);

  const route = routes.find(
    (candidate) => candidate.method === req.method && candidate.path === pathname
  );

  if (route) {
    route.handler(req, res);
    return;
  }

  handleNotFound(req, res);
}

// Builds the server and tracks its live sockets.
function createServer() {
  const server = http.createServer(handleRequest);

  server.on('connection', (socket) => {
    connections.add(socket);
    socket.on('close', () => connections.delete(socket));
  });

  return server;
}

// Resolves configuration, wires error handling, then listens and reports the bound port.
function start() {
  const resolved = resolvePort(process.env.PORT);

  if (resolved.error) {
    console.error(resolved.error);
    process.exit(1);
  }

  const { port } = resolved;
  const server = createServer();

  // Attached before listen(): a bind failure arrives on this event, not in the listen callback.
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(
        `Port ${port} is already in use: stop the process using it or set PORT ` +
          `to another value between ${PORT_MIN} and ${PORT_MAX}.`
      );
    } else {
      console.error(`Failed to start server: ${error.message}`);
    }
    process.exit(1);
  });

  server.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });

  process.on('SIGINT', () => shutdown(server));
}

// Controlled shutdown: log once, stop accepting connections, release the sockets, exit 0.
function shutdown(server) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  console.log('Server shutting down');

  // The exit runs from the close callback, which fires once no connection is open.
  server.close(() => process.exit(0));

  // Sockets are destroyed here, outside that callback: on its own close() waits for idle
  // keep-alive connections, which would delay the exit by the keep-alive timeout.
  for (const socket of connections) {
    socket.destroy();
  }
}

start();
