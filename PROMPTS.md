# PROMPTS.md – Context for AI-Assisted Development

## What this project is
A multi-user Personal To-Do web application built for the GetFly Technologies internship assignment. The full specification is the assignment brief; this file gives an AI the minimum context to continue work correctly.

## Technology stack (fixed)
- **Client:** React 18, Vite, JavaScript, CSS, React Router, Axios
- **Server:** Node.js, Express, JavaScript, JWT (httpOnly cookie), bcryptjs
- **Database:** MongoDB with Mongoose
- Plain CSS, React Context for auth state, no TypeScript, no UI frameworks, no Redux.

## Architecture
```
Browser (React SPA)
  └─ services/api.js  → axios instance, baseURL = Vite proxy / http://localhost:5000, withCredentials
       └─ Express REST API (/api/auth, /api/tasks, /api/users)
            ├─ middleware/auth.js (protect) verifies JWT from cookie → req.user.id
            ├─ controllers hold all business logic
            ├─ models: User, Task (Task.user → User._id, indexed)
            └─ Mongoose / MongoDB
```
- Auth: JWT signed with `JWT_SECRET`, set as http-only cookie `token`. Frontend never touches the token.
- Data privacy: every task operation filters by `req.user.id`. Foreign task IDs return 404.
- Dashboard stats are computed on the client from the real task list returned by `GET /api/tasks`.

## Key API surface
Auth: `POST /api/auth/register|login|logout`, `GET /api/auth/me`
Tasks: `GET|POST /api/tasks`, `GET|PUT|DELETE /api/tasks/:id`, `PATCH /api/tasks/:id/status`
Users: `GET|PUT /api/users/profile`, `PATCH /api/users/change-password`
Response shape: `{ success: true, data }` or `{ success: false, message }`.

## Instructions for future AI work
1. Read TASKS.md (requirements + status), STAGING.md (current state), RULES.md (standards), STYLEGUIDE.md (UI rules) before changing anything.
2. Never restart or rewrite the project from scratch; extend the existing code.
3. Do not add dependencies, folders, features, or documentation beyond the assignment.
4. Do not break the rules: no TypeScript, no plain-text passwords, no trusting client-supplied userId, no exposing password hashes.
5. Keep mock data out of the final app — everything must come from the real API.
6. After any change: run `npm test` in `server/`, `npm run build` in `client/`, and update TASKS.md/STAGING.md.
7. Never commit `.env` or real credentials.



