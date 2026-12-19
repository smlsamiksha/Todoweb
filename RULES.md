# RULES.md – Development Standards

## Project context
Personal To-Do web app for the GetFly Technologies internship assignment. Simple, secure, professional, explainable to a beginner.

## Technology rules
- JavaScript only. No TypeScript.
- Stack is fixed: React + Vite + React Router + Axios (client); Node + Express + JWT + bcrypt + Mongoose (server); MongoDB.
- No UI libraries (no Tailwind, MUI, Bootstrap). Plain CSS only.
- No state libraries (no Redux/Zustand). React Context is enough.
- No extra frameworks, ORMs, or tools unless the assignment requires them.
- Dependencies: keep to the minimum needed. Check before adding any package.

## Code rules
- Simple > clever. Code must be readable by a beginner.
- No comments unless a line is genuinely non-obvious.
- No dead code, no dummy buttons, no placeholder APIs, no fake data in the final deliverable.
- No duplicated business logic in routes — logic lives in controllers.
- Consistent JSON responses: `{ success: true, data }` / `{ success: false, message }`.
- Proper HTTP status codes: 200/201/204/400/401/404/409/500.
- Validate all user input on the server. Client validation is UX only, never security.
- Handle errors centrally (one Express error handler), never swallow errors silently.

## Security rules
- Passwords: bcrypt only, never logged, never returned by any API.
- JWT: signed, short expiry (7 days), stored in an HTTP-only cookie.
- Never trust `userId` from the request body — always use `req.user.id` from verified JWT middleware.
- Every task query filters by the authenticated user. Cross-user access → 404 (no data leak).
- No secrets in code. `.env` is git-ignored; only `.env.example` is committed.
- Cookies: `httpOnly`, `sameSite: 'lax'`, `secure` in production.

## Folder structure rules
- Follow the structure in the assignment exactly: `client/src/{components,pages,context,services,styles,utils}` and `server/{config,controllers,middleware,models,routes,utils}`.
- Do not create extra folders. One concern per file.
- Services (client) own all Axios calls; pages never call Axios directly.

## Process rules
- Test before claiming something works (run server tests, run `npm run build`, exercise the UI).
- Fix root causes; never hide or skip errors.
- Update TASKS.md and STAGING.md as work completes.
- Update README.md when implementation changes.
