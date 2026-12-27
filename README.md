# Assignment 2 — Expenses API (Express 5 MVC)

* **Full name:** Ataly Zhailybaev
* **Group:** SE-2530
* **Last digit of student ID:** 9
* **Variant:** 9 (Expenses, `/api/expenses`)

## Setup and Run

Requires Node.js 22 or newer and npm.

```bash
npm install
npm start
```

For development with auto-reload:

```bash
npm run dev
```

Default port is `3000`; you can override it with `PORT` (for example, `PORT=4000 npm start`).

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | API info, variant, and list of endpoints |
| `GET` | `/api/expenses` | List all expenses; optional `?category=<value>` filter |
| `GET` | `/api/expenses/:id` | Get one expense by ID |
| `POST` | `/api/expenses` | Create a new expense (`201` + `Location` header) |
| `PUT` | `/api/expenses/:id` | Replace an expense completely (all fields required) |
| `PATCH` | `/api/expenses/:id` | Update only the provided fields and refresh `updatedAt` |
| `DELETE` | `/api/expenses/:id` | Delete an expense (`204`, empty body) |

## Architecture

Requests first pass through `requestId` (which sets `req.id` and `X-Request-Id`) and `logger` (which logs timestamp, short request ID, method, URL, status, and duration on `finish`), then `express.json()` parses the JSON body. `app.js` serves `GET /` and mounts `expenses.routes.js` at `/api/expenses`, where `validateBody` runs before the controller on `POST`, `PUT`, and `PATCH`. Controllers read `req`, invoke `expenses.model.js`, and send JSON responses with status codes and headers, while the model handles `fs/promises` persistence in `data/expenses.json` and variant validation rules. Unmatched paths reach `notFound` (`404` JSON), and all errors—including invalid JSON (`400`), async errors, and unexpected `500` errors—are handled centrally in `errorHandler.js`.

## What Express Replaced

1. Manual request stream reading and `JSON.parse` (`parseJsonBody` in Assignment 1) -> `express.json()`.
2. Manual `new URL()` and path-segment routing (`router.js`) -> `express.Router()`, `req.params`, and `req.query`.
3. Manual `res.writeHead()` / `Content-Type` formatting (`sendJson`) -> `res.status()`, `res.set()`, and `res.json()`.
4. Per-route error checks and manual `405`/`404` wiring -> `router.route().all()` for `405` + `Allow`, `notFound` middleware, and centralized `(err, req, res, next)` error handling.

## Postman Collection

Collection v2.1 is located at `postman/assignment2.postman_collection.json` and includes all CRUD/info endpoints plus error cases (invalid JSON `400`, validation `400`, not found `404`, method not allowed `405`, unknown path `404`).
