# Social Events API Server

A REST API server for a social events app, backed by MongoDB. Built with Express 5 and the native MongoDB driver, consumed by a Next.js frontend.

## Tech Stack

| Layer     | Choice                                       |
| --------- | -------------------------------------------- |
| Runtime   | Node.js (ES modules)                         |
| Framework | Express **5**                                |
| Database  | MongoDB via the native `mongodb` driver      |
| Config    | `dotenv` (reads `.env`)                      |
| CORS      | `cors` (enabled for all origins)             |

No build step, no TypeScript, no ORM — plain JavaScript in a single file.

## Setup

```bash
npm install
```

Create a `.env` in the project root:

```
MONGODB_URI=your_mongodb_connection_string
```

> `MONGODB_URI` is required — the server crashes at startup without it. `.env` is gitignored.

## Run

```bash
node index.js
```

Server listens on **http://localhost:5000**. There is no dev/watch script and no test suite (`npm test` exits 1 by design).

## API

Base URL: `http://localhost:5000`

| Method   | Route                  | Description                                        |
| -------- | ---------------------- | -------------------------------------------------- |
| `GET`    | `/`                    | Health check — `"Hello world"`                     |
| `POST`   | `/event`               | Create an event                                    |
| `GET`    | `/event`               | List all events                                    |
| `GET`    | `/event/:id`           | Get one event by id                                |
| `PUT`    | `/event/:id`           | Update an event                                    |
| `DELETE` | `/event/:id`           | Delete an event                                    |
| `POST`   | `/event/:id/join`      | Join an event (adds `email` to `participants`)     |
| `DELETE` | `/event/:id/join`      | Leave an event (removes `email` from `participants`) |
| `GET`    | `/manage?email=`       | Events created by or joined by that email          |

### Examples

**Create an event**

```bash
curl -X POST http://localhost:5000/event \
  -H "Content-Type: application/json" \
  -d '{"title":"Picnic","date":"2026-12-10","createdBy":"user@example.com"}'
# 201 { "success": true, "insertedId": "..." }
```

**Join / leave** (note: `DELETE` also takes a JSON body)

```bash
curl -X POST http://localhost:5000/event/<id>/join \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com"}'

curl -X DELETE http://localhost:5000/event/<id>/join \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com"}'
```

**My events**

```bash
curl "http://localhost:5000/manage?email=user@example.com"
```

## Data Model

Stored in database `social-events`, collection `events`:

```json
{
  "_id": "ObjectId",
  "title": "Picnic",
  "date": "2026-12-10",
  "createdBy": "user@example.com",
  "participants": ["user@example.com"],
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

- `_id` and `createdAt` are protected from `PUT` updates; `updatedAt` is set automatically.
- `participants` is deduplicated (`$addToSet` / `$pull`).

## Response Conventions

- Success: `200`/`201` with JSON.
- Errors: JSON with a `message` field (and `success: false` on newer routes) — shaped for direct display by the Next.js frontend.
  - `400` invalid id · `404` not found · `500` server/db error.

## Known Issues

Verified against the current code — fix these before relying on the API:

1. **`eventsCollection` is undefined** — 6 handlers (single-event GET, PUT, DELETE, join, leave, manage) reference `eventsCollection` but only `mongoClientCollections` exists. These routes return `500 "eventsCollection is not defined"` until one name is used consistently.
2. **Single-event GET registered as `app.get("")`** — should be `app.get("/event/:id")`. The empty path matches `/`, so it shadows the root route (root returns `400 Invalid event ID`) while `/event/:id` returns `404`.

## Project Layout

```
index.js        # entire server: config, DB connection, all routes
.env            # MONGODB_URI (gitignored)
package.json    # deps only — no scripts beyond the placeholder "test"
```

Routes are intentionally inline in `index.js`; split into routers only if the file grows unwieldy.
