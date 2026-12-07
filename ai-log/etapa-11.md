# Stage 11 AI log

## Tools and request

The user supplied the Stage 11 PDF and asked Codex to implement it in Smart
Invoice Payer. Codex reviewed the guide, the Express and MariaDB code from
Stage 10, and the existing invoice screens and test selectors.

## Changes

- Added registration, login and session lookup in Express. Registration stores
  only a bcrypt hash, login returns the same error for an unknown email and a
  wrong password, and session responses expose only public user fields.
- The middleware checks the token signature and expiry. Invoice queries use
  the owner from the verified token for list, detail, create, update and delete.
- Added React login and registration pages, private routes, session restoration
  on refresh and a logout button. Preserved the invoice form and test selectors.
- Added two demo accounts with separate invoices on a fresh database. Supplied
  an optional script for local Stage 10 demo volumes so the existing data can
  be kept.

## Verification

- On a separate MariaDB 11.4 Compose project, checked account creation,
  duplicate email, the stored bcrypt hash, identical failed-login responses,
  missing and expired tokens, and successful invoice CRUD for the owner.
  The second account could neither see, read, update nor delete the invoice.
- Tested the Stage 10 demo migration twice on a copy of the old schema.
  The original invoice IDs and owners stayed intact.
- Chrome verified registration, return to the requested private detail page,
  refresh, logout, expiration, and switching accounts across tabs. Frontend
  lint and the production build passed.
- Independent review identified the copied example secret, invalid expiration
  settings and cross-tab session changes. The example now produces a temporary
  signing key, invalid durations block startup, and tabs resynchronize the
  session. The browser test also caught a logout redirect race, which was
  corrected and tested again.

## What I learned

The React route guard controls navigation. Authorization belongs in the API
and in the SQL queries, so requesting an invoice URL directly still requires
ownership. The browser keeps the JWT in local storage as requested by the
guide, and removes it on sign-out or after a protected request rejects it.
