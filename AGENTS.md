# AGENTS.md

## What this is

Single-file Express server (`index.js`) for a social-events API. Not a monorepo; no build step, no tests, no lint.

- ESM (`"type": "module"`), top-level `await` is used — do not convert to CommonJS.
- Express **5** (`^5.3.0`), not 4: async handlers are auto-forwarded to the error handler, and path matching uses path-to-regexp v8 (route patterns differ from Express 4).
- MongoDB native driver (`mongodb` `^7`), not Mongoose.
- `dotenv/config` is imported at the top of `index.js`; config comes from `.env` (gitignored).

## Commands

- Run: `node index.js` (no `dev` script, no nodemon). Listens on hardcoded port **5000**.
- `npm test` intentionally exits 1 (`no test specified`). There is no test, lint, format, or typecheck tooling — don't invent a verification command; just run the server.

## Environment

- `.env` must define `MONGODB_URI` or startup crashes (`connectToMongoDB` swallows the error and returns `undefined`, then `.db()` throws). Copy from `.env.example` if present; otherwise the var name is exactly `MONGODB_URI`.

## Endpoints

- `POST /event` — inserts `req.body` into `events`; responds `201 { success, insertedId }` or `500 { message }`.
- `GET /event` — returns all events as a JSON array; `500 { message }` on failure.
- Keep error responses JSON with a `message` field — a Next.js form displays them directly.

## Conventions

- Database name: `social-events`; collection: `events`.
- Route handlers are inline in `index.js` — no routers/controllers yet. Keep new routes there unless the file is being split up.
