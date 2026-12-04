# Stage 10 AI log

## Tools

- Claude Code (Claude Opus 5.5), Node.js 24, npm, Docker Desktop with Docker
  Compose, MariaDB 11.4, curl, Chrome driven by `playwright-core`, and Git.

## Request and result

The user asked to move Smart Invoice Payer from in-memory data to MariaDB and
to complete CRUD in the interface, keeping the Stage 9 routes, response format,
and `data-testid` selectors. Claude read the README, `tw.json`, both
`package.json` files, and the Stage 9 code, then adapted the TaskFlow example
to invoices (`facturi`), categories (`categorii`), urgency (`urgenta`), and
payment status (`platita`).

- Added `docker-compose.yml` (MariaDB 11.4, healthcheck, configurable port bound
  to `127.0.0.1`, persistent `db_data` volume, `database/schema.sql` mounted
  read-only in `/docker-entrypoint-initdb.d`).
- Wrote `database/schema.sql` with `users`, `categorii`, and `facturi` in
  `utf8mb4`: primary keys, `user_id NOT NULL ... ON DELETE CASCADE`,
  `categorie_id NULL ... ON DELETE SET NULL`, the `urgenta` ENUM, the `platita`
  BOOLEAN, and `created_at`. The seed has the demo user `id=1`, three
  categories, and six invoices; one has no category.
- Added `.env.example` (root, for Compose) and `backend/.env.example` with the
  same `DB_NAME`, `DB_USER`, `DB_PASSWORD`, and `DB_PORT`. The app connects as a
  dedicated user, not root. Added a root `.gitignore` for `.env`,
  `node_modules/`, and `dist/`.
- Backend: added `mysql2` and `dotenv`. `src/env.js` loads `backend/.env` before
  `src/db.js` creates the pool. `server.js` runs `SELECT 1` before listening and
  exits with code 1 and a clear message if MariaDB does not respond.
- Rewrote `routes/facturi.js` on top of the pool. All values use `?`
  parameters, every query is limited to `user_id = 1`, and PATCH builds `SET`
  only from a fixed list of columns. One `LEFT JOIN` query feeds list, detail,
  create, and update responses, adds `categorie_nume`, and converts `platita`
  from 0/1 to a boolean. The list is ordered unpaid first, newest first.
- Extended validation with `categorie_id` (positive integer or `null`); the
  route checks that the category exists. PATCH with no editable field returns
  400. Added `GET /categorii`.
- Frontend: the list and detail pages load categories in parallel with their
  data. `InvoiceForm` is now shared by adding and editing (`form-categorie_id`,
  `form-platita`, `form-cancel`). The detail page shows the category and
  creation date and has `detail-edit` and `detail-delete`.
- Updated `tw.json` with `categories` and a `sample` that uses `categorie_id: 1`.

## Verification

- `npm run lint` and `npm run build` in `frontend/` passed. The backend has no
  test script; `npm ci` installed it from the updated lockfile.
- `docker compose up -d --wait` reached `healthy`. The schema script ran on
  the first start; diacritics, foreign keys, and the ENUM were correct in
  `SHOW CREATE TABLE`. `invoice_app` only has rights on `smart_invoice` and
  is refused access to `mysql.user`.
- An API script ran 39 checks, and all passed: status codes 200/201/204 (empty body)/400/404, invalid
  IDs (`abc`, `0`, `-1`, `1.5`, `1e3`), empty PATCH, invalid ENUM and boolean,
  missing category on POST and PATCH, `categorie_id: null`, ordering, booleans,
  and a title with quotes, punctuation, HTML, diacritics, and emoji stored
  intact. A second title with backslashes and SQL text was also returned
  unchanged.
- An invoice inserted directly for a second user returned 404 on GET, PATCH,
  and DELETE and did not appear in the list. Deleting that user removed the
  invoice through `ON DELETE CASCADE`.
- A Playwright script drove Chrome against the compiled frontend
  (`vite preview`), and all 24 UI checks passed: add with category, form reset,
  toggle, detail category and date, edit prefill, cancel without a request,
  save with PATCH and "Fără categorie" sent as `null`, server error in
  `form-error`, delete from detail (dismiss and confirm), delete from the list,
  and the missing-invoice error.
- Persistence: an invoice created through the API was still present after
  restarting the backend and after `docker compose stop` / `start`.
  `npm start` with MariaDB stopped printed the connection message and exited
  with code 1.
- Reset: on a separate Compose project (`tw-reset-test`, port 3310), an extra
  row disappeared after `docker compose down -v`, and the six sample invoices
  came back. The main volume was not touched.
- Clean clone: cloned the Stage 10 commit into a temporary folder, copied both
  `.env.example` files to `.env`, ran `docker compose up -d --wait` under a
  separate project name, `npm ci` + `npm start` in `backend/`, and `npm ci`,
  `npm run lint`, `npm run build`, `vite preview` in `frontend/`. The API
  script and the UI script all passed against the clone. A `.gitattributes`
  rule keeps `database/schema.sql` with LF endings on Windows clones. The
  clone's test volume was then removed with `docker compose down -v`.
- The first UI run against the clone hit an old `vite preview` process that was
  still holding port 5173. After stopping it, the clone's preview started and
  the UI checks were run again, and all passed.

## Corrections after review

- The user compared the result with the Stage 10 guide and found that `users`
  had no `parola_hash` column. Claude added
  `parola_hash VARCHAR(255) NOT NULL` with the guide's column order and the
  placeholder `not-set-until-s11` for the demo user.
- `schema.sql` runs only on an empty volume, so the running database was
  updated with `ALTER TABLE` to keep the saved invoices. The new schema was
  checked from scratch on a separate Compose project: three tables, foreign
  keys with CASCADE and SET NULL in `information_schema`, the demo user with
  the placeholder, and `down -v` returning the six sample invoices. The API
  script passed again, and `GET /facturi/1 OR 1=1` returned 400.
- The README checklist used Claude's own requirement order. It was rewritten
  with the official S10-R1–S10-R9 IDs and wording from the guide.

## What I learned

Because the frontend already sent every request through `api.js`, the move to
MariaDB stayed inside the backend apart from the new category fields. The
dynamic `SET` clause is safe only because column names come from a fixed list
while all values still go through `?` placeholders.
