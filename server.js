// Node.js HTTP tutorial server: GET /hello answers "Hello world" and every other
// method-and-path combination answers "Not Found". Single file, CommonJS; the only
// module loaded is Node's built-in http module.

const http = require('http');

// Contract literals: the header value, both response bodies, the default port and the port bounds.
const DEFAULT_PORT = 3000;
const PORT_MIN = 1024;
const PORT_MAX = 65535;
const CONTENT_TYPE = 'text/plain';
const HELLO_BODY = 'Hello world';
const NOT_FOUND_BODY = 'Not Found';

let shuttingDown = false;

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

const routes = [{ method: 'GET', path: '/hello', handler: handleHello }];

// Serves the single matched route.
function handleHello(req, res) {
  sendText(res, 200, HELLO_BODY);
}

// Serves every unmatched request, whatever its method or path.
function handleNotFound(req, res) {
  sendText(res, 404, NOT_FOUND_BODY);
}

// The request pipeline: extract the pathname, log, match against the route table, dispatch, and fall back to the 404 handler.
function handleRequest(req, res) {
  // Only the pathname is compared, so the query string is discarded here.
  let pathname;

  try {
    ({ pathname } = new URL(req.url, 'http://localhost'));
  } catch {
    pathname = null;
  }

  logRequest(req.method, pathname === null ? req.url : pathname);

  const route = routes.find(
    (candidate) => candidate.method === req.method && candidate.path === pathname
  );

  if (route) {
    route.handler(req, res);
    return;
  }

  handleNotFound(req, res);
}

// Builds the server, tracks its live sockets, and drops one that arrives after shutdown began.
function createServer() {
  const server = http.createServer(handleRequest);

  server.on('connection', (socket) => {
    connections.add(socket);
    socket.on('close', () => connections.delete(socket));

    if (shuttingDown) {
      socket.destroy();
    }
  });

  return server;
}

// Guards the console streams, resolves configuration, wires error handling, listens, logs the port, then registers SIGINT.
function start() {
  process.stdout.on('error', (error) => {
    if (error.code !== 'EPIPE') {
      throw error;
    }
  });

  process.stderr.on('error', (error) => {
    if (error.code !== 'EPIPE') {
      throw error;
    }
  });

  const resolved = resolvePort(process.env.PORT);

  if (resolved.error) {
    console.error(resolved.error);
    process.exitCode = 1;
    return;
  }

  const { port } = resolved;
  const server = createServer();

  // Attached before listen(): a bind failure arrives on this event, not in the listen callback.
  server.on('error', (error) => {
    if (shuttingDown || server.listening) {
      shuttingDown = true;
      console.error(error.message);
      process.exitCode = 1;
      server.close();

      for (const socket of connections) {
        socket.destroy();
      }

      return;
    }

    if (error.code === 'EADDRINUSE') {
      console.error(
        `Port ${port} is already in use: stop the process using it or set PORT ` +
          `to another value between ${PORT_MIN} and ${PORT_MAX}.`
      );
    } else {
      console.error(`Failed to start server: ${error.message}`);
    }
    process.exitCode = 1;
    return;
  });

  server.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });

  process.on('SIGINT', () => shutdown(server));
}

// Controlled shutdown: log once, stop accepting connections, then destroy the tracked sockets outside the close callback and exit 0 from it.
function shutdown(server) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  console.log('Server shutting down');

  server.close(() => process.exit(0));

  for (const socket of connections) {
    socket.destroy();
  }
}

start();
