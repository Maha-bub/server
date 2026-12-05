# AGENTS.md

## What this is

Single-file Express server (`index.js`, ~200 lines) for a social-events API. Not a monorepo; no build step, no tests, no lint.

- ESM (`"type": "module"`), top-level `await` is used — do not convert to CommonJS.
- Express **5** (`^5.3.0`), not 4: async handlers are auto-forwarded to the error handler, and path matching uses path-to-regexp v8 (route patterns differ from Express 4).
- MongoDB native driver (`mongodb` `^7`), not Mongoose.
- `dotenv/config` is imported at the top of `index.js`; config comes from `.env` (gitignored).

## Commands

- Run: `node index.js` (no `dev` script, no nodemon). Listens on hardcoded port **5000** — the `const port = 5000` at the top is unused; `app.listen(5000)` is what binds, so changing the const does nothing.
- `npm test` intentionally exits 1 (`no test specified`). There is no test, lint, format, or typecheck tooling — don't invent a verification command; just run the server and hit routes with curl/fetch.

## Environment

- `.env` must define `MONGODB_URI` or startup crashes (`connectToMongoDB` swallows the error and returns `undefined`, then `.db()` throws). The var name is exactly `MONGODB_URI`.

## Endpoints

- `GET /` — "Hello world" (currently shadowed — see Known bugs).
- `POST /event` — inserts `req.body`; responds `201 { success, insertedId }` or `500 { message }`.
- `GET /event` — all events as a JSON array.
- single-event GET — **broken**, see Known bugs.
- `PUT /event/:id` — `$set`s the body (strips `_id`/`createdAt`, adds `updatedAt`); `400` invalid id, `404` no match.
- `DELETE /event/:id` — removes one event.
- `POST /event/:id/join` — `$addToSet`s `req.body.email` into `participants`.
- `DELETE /event/:id/join` — `$pull`s the email. **Requires a JSON body with `email`** — DELETE-with-body; clients that strip DELETE bodies will break here.
- `GET /manage?email=` — events where the user is `createdBy` or in `participants`, sorted by the `date` field descending.

## Known bugs (verified — fix these, don't copy them)

- `eventsCollection` is referenced by 6 handlers (single-event GET, PUT, DELETE, join, leave, manage) but **never defined** — only `mongoClientCollections` exists. Those routes all return `500 { success:false, message:"eventsCollection is not defined" }` until one name is chosen and used consistently.
- The single-event GET is registered as `app.get("")` instead of `app.get("/event/:id")`. The empty path matches `/`, so it shadows the Hello-world route (root returns `400 Invalid event ID`) while the intended `/event/:id` route 404s and `req.params.id` is always undefined.

## Conventions

- Database name: `social-events`; collection: `events`. Document shape: `createdBy` (email), `participants` (array of emails), `date`, `createdAt`/`updatedAt`.
- Error responses are JSON with a `message` field (a Next.js form displays them directly); newer handlers also include `success: false`.
- Route handlers are inline in `index.js` — no routers/controllers. Keep new routes there unless the file is being split up.
- Comments are a mix of English and Bengali — that's intentional, don't "clean them up".
