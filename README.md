
<div align="center">

# Personal To-Do App

**A simple way to manage your daily tasks.**

Built with React, Node.js and MongoDB.

[Features](#features) · [Tech Stack](#tech-stack) · [Installation](#installation) · [Privacy](#privacy)

</div>

---

## Overview

Personal To-Do App is a task management application developed for the GetFly Technologies internship assignment.

It allows users to manage their tasks through individual accounts, with each user's data kept separate.

## Features

| Feature | Description |
|:---|:---|
| Authentication | Register, login and logout |
| Task Management | Create, edit and delete tasks |
| Task Status | Complete and reopen tasks |
| Priority | Low, Medium and High |
| Due Date | Set task date and time |
| Dashboard | Pending, completed, overdue and upcoming tasks |
| Search & Filter | Find and organise tasks |
| Profile | Update personal details and password |

## Tech Stack

<div align="center">

| Frontend | Backend | Database |
|:---:|:---:|:---:|
| React.js | Node.js | MongoDB |
| Vite | Express.js | Mongoose |
| CSS | JWT | bcryptjs |

</div>

## Installation

<details>
<summary><strong>01 · Clone repository</strong></summary>

```bash
git clone https://github.com/smlsamiksha/Todoweb.git
cd Todoweb
```

</details>

<details>
<summary><strong>02 · Backend setup</strong></summary>

```bash
cd server
npm install
```

Create a `.env` file inside the server directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend:

```bash
npm run dev
```

</details>

<details>
<summary><strong>03 · Frontend setup</strong></summary>

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173

</details>

## Privacy

Each task is associated with its owner. The backend verifies ownership before allowing task operations.

Passwords are hashed, and authentication uses JWT stored in an HTTP-only cookie.

## Tests

**Backend**

```bash
cd server
npm test
```

**Frontend**

```bash
cd client
npm test
```

---

<div align="center">

**GetFly Technologies**

Internship Development Assignment · 2026

</div>
