# Personal To-Do App – GetFly Technologies Internship Assignment

A complete multi-user personal to-do web application. Users register, log in, manage their own tasks (create, edit, delete, complete, reopen), view an overview dashboard, and update their profile/password. Every user sees only their own data.

> Status: fully implemented and tested. See [TASKS.md](TASKS.md) for the requirement checklist and [STAGING.md](STAGING.md) for progress.

## 1. Main features
- **Authentication** – register, login, logout; JWT stored in an HTTP-only cookie; bcrypt password hashing; protected routes.
- **Task management** – title (required), optional description, priority (Low/Medium/High), due date + due time, status (Pending/Completed); create, view, edit, delete (with confirmation), complete, reopen.
- **Dashboard** – overview cards (Total / Pending / Completed / Overdue), task categories (All, Pending, Completed, Upcoming, Overdue), search by title, filter by status and priority, sort by due date. All numbers are computed from real database records.
- **Profile & settings** – view/update name and email (email must stay unique), change password (requires current password).
- **Privacy** – strict backend ownership checks on every task API; users can never see or modify another user's tasks.

## 2. Technology stack
| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, JavaScript, CSS, React Router, Axios |
| Backend | Node.js, Express, JavaScript, JWT, bcryptjs |
| Database | MongoDB, Mongoose |
| Tests | Node built-in `node:test`, supertest, mongodb-memory-server |

## 3. Project structure
```
.
├── client/
│   └── src/
│       ├── components/     # Sidebar, Topbar, TaskTable, TaskFormModal, ConfirmDialog, Toast, StatCard, Spinner, EmptyState, ProtectedRoute
│       ├── pages/          # Login, Register, Dashboard, Tasks, Profile
│       ├── context/        # AuthContext (current user, login/register/logout)
│       ├── services/       # api.js (axios), authService, taskService, userService
│       ├── styles/         # global.css, layout.css, auth.css, tasks.css, profile.css
│       ├── utils/          # dates.js, constants.js
│       ├── App.jsx
│       └── main.jsx
├── server/
│   ├── config/db.js        # Mongoose connection
│   ├── controllers/        # authController, taskController, userController
│   ├── middleware/         # auth.js (protect), errorHandler.js, validate.js
│   ├── models/             # User.js, Task.js
│   ├── routes/             # authRoutes, taskRoutes, userRoutes
│   ├── utils/              # generateToken.js, ApiError.js
│   ├── tests/              # automated API tests
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── TASKS.md · RULES.md · PROMPTS.md · STAGING.md · STYLEGUIDE.md
├── README.md
├── .env.example
└── .gitignore
```

## 4. Installation
Prerequisites: Node.js 18+, npm, MongoDB (local or Atlas) for running the server.

```bash
git clone <your-repo-url>
cd personal-todo-app
```

## 5. Backend setup
```bash
cd server
npm install
cp .env.example .env      # Windows: copy .env.example .env
# edit .env and set the values listed in section 7
npm run dev               # starts Express on http://localhost:5000
```

## 6. Frontend setup
```bash
cd client
npm install
npm run dev               # starts Vite on http://localhost:5173
```
The Vite dev server proxies `/api` to `http://localhost:5000`, so no client `.env` is required for development.

## 7. MongoDB configuration & environment variables
Create `server/.env` from `server/.env.example`:

| Variable | Meaning | Example |
|---|---|---|
| `PORT` | Express port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/personal-todo` or your Atlas URI |
| `JWT_SECRET` | JWT signing secret (long random string) | — |
| `CLIENT_URL` | Frontend origin for CORS | `http://localhost:5173` |
| `NODE_ENV` | `development` / `production` / `test` | `development` |

`.env` files are git-ignored. Never commit real secrets.

## 8. How to run the project
```bash
# terminal 1
cd server && npm run dev
# terminal 2
cd client && npm run dev
```
Open http://localhost:5173, register an account, and start adding tasks.
Production build: `cd client && npm run build` (output in `client/dist`), then serve it with any static server while running `cd server && npm start`.

## 9. API endpoint documentation
All responses are JSON: success `{ "success": true, "data": ... }`, failure `{ "success": false, "message": "..." }`.
Auth endpoints require/use the `token` HTTP-only cookie.

### Auth
| Method | Endpoint | Body | Success |
|---|---|---|---|
| POST | `/api/auth/register` | `{ name, email, password, confirmPassword }` | 201 – sets cookie, returns user |
| POST | `/api/auth/login` | `{ email, password }` | 200 – sets cookie, returns user |
| POST | `/api/auth/logout` | – | 200 – clears cookie |
| GET | `/api/auth/me` | – | 200 – current user |

### Tasks (all require auth, scoped to the logged-in user)
| Method | Endpoint | Body / query | Success |
|---|---|---|---|
| GET | `/api/tasks` | `?search=&status=&priority=&sort=dueDate&order=asc` | 200 – user's tasks |
| POST | `/api/tasks` | `{ title, description?, priority, dueDate, dueTime }` | 201 |
| GET | `/api/tasks/:id` | – | 200 / 404 if not owned |
| PUT | `/api/tasks/:id` | task fields | 200 / 404 |
| DELETE | `/api/tasks/:id` | – | 200 / 404 |
| PATCH | `/api/tasks/:id/status` | `{ status: "pending" \| "completed" }` | 200 / 404 |

### Profile (require auth)
| Method | Endpoint | Body | Success |
|---|---|---|---|
| GET | `/api/users/profile` | – | 200 |
| PUT | `/api/users/profile` | `{ name, email }` | 200 (409 if email taken) |
| PATCH | `/api/users/change-password` | `{ currentPassword, newPassword, confirmPassword }` | 200 |

Error codes used: 400 validation · 401 unauthenticated/bad credentials/bad token · 404 not found (or not owned) · 409 duplicate email · 500 server error.

## 10. Authentication explanation
- On register/login the server verifies input, bcrypt-hashes the password (register) or compares hashes (login), then signs a JWT containing only the user id with `JWT_SECRET`.
- The JWT is returned **only** as an `httpOnly` cookie (`token`), so JavaScript cannot read it and XSS cannot steal it. The React app calls APIs with `withCredentials: true`.
- `server/middleware/auth.js` reads the cookie, verifies the signature and expiry, loads the user, and attaches `req.user`. Expired/invalid/missing tokens → 401. Private routes in React are wrapped in `ProtectedRoute`, which redirects to `/login` when `GET /api/auth/me` fails.
- Passwords are stored as bcrypt hashes in `users.password`; every API response strips the password field.

## 11. User privacy and task ownership
- `Task.user` stores the id from the verified JWT (`req.user.id`). A `userId` in a request body is never trusted.
- `GET /api/tasks` always filters `{ user: req.user.id }` — each user's list is independent.
- For `GET/PUT/DELETE/PATCH /api/tasks/:id` the server queries `{ _id: id, user: req.user.id }`; if nothing matches it returns **404** — whether the task belongs to someone else or does not exist — so no information leaks between users.
- There is no admin role, no task sharing, and no way to assign a task to another user.

## 12. Testing instructions
```bash
cd server
npm test        # runs automated API tests with an in-memory MongoDB (no local Mongo needed)
```
Covered: registration (success, duplicate email, validation), login (success, wrong password), logout, access without token, expired/invalid token, task CRUD, complete/reopen, search/status/priority/sort filters, due-date validation, profile update + duplicate email, change-password (wrong current password, weak password), and two-user privacy tests (list isolation; edit/delete/complete of another user's task → 404).

Manual UI checks (already performed): register → login → dashboard stats → add/edit/delete/complete/reopen → search/filter/sort → profile update → password change → logout; responsive layout at 1440px/900px/480px; no console errors or failed requests.

## 13. Screenshots
Add screenshots here after running the app locally:
- Login / Register
- Dashboard with stats and task list
- Task form modal / delete confirmation
- Upcoming / Completed / Overdue views
- Profile & settings
- Mobile layout

## 14. GitHub submission
```bash
git init
git add .
git commit -m "Personal To-Do app - GetFly internship assignment"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```
`.env`, `node_modules/`, and `dist/` are excluded by `.gitignore`.
