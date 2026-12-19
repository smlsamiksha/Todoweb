<div align="center">

# Personal To-Do App

**Organise your tasks. Manage your day.**

A simple task management application built for the GetFly Technologies internship assignment.

<br/>

<img src="https://skillicons.dev/icons?i=react,vite,js,css,nodejs,express,mongodb,git,github" alt="Technology stack" />

<br/><br/>

<a href="#overview">Overview</a> &nbsp;·&nbsp;
<a href="#features">Features</a> &nbsp;·&nbsp;
<a href="#technology">Technology</a> &nbsp;·&nbsp;
<a href="#getting-started">Getting Started</a> &nbsp;·&nbsp;
<a href="#security">Security</a>

</div>

---

## Overview

Personal To-Do App helps users manage everyday tasks through individual accounts. Users can create tasks, set priorities and deadlines, and keep track of their work from one dashboard.

## Features

<div align="center">
<table>
<tr>
<td align="center" width="50%">
<strong>Task Management</strong><br/><br/>
Create and edit tasks<br/>
Delete tasks<br/>
Complete or reopen tasks<br/>
Set priority and due dates
</td>
<td align="center" width="50%">
<strong>Task Organisation</strong><br/><br/>
Search tasks<br/>
Filter by status and priority<br/>
Sort by due date<br/>
View upcoming and overdue tasks
</td>
</tr>
<tr>
<td align="center" width="50%">
<strong>Dashboard</strong><br/><br/>
Total task overview<br/>
Pending tasks<br/>
Completed tasks<br/>
Overdue tasks
</td>
<td align="center" width="50%">
<strong>Account</strong><br/><br/>
Register and log in<br/>
Log out securely<br/>
Update profile details<br/>
Change password
</td>
</tr>
</table>
</div>

## Technology

<div align="center">
<table>
<tr>
<td align="center"><strong>Frontend</strong><br/>React.js<br/>Vite<br/>CSS</td>
<td align="center"><strong>Backend</strong><br/>Node.js<br/>Express.js<br/>REST API</td>
<td align="center"><strong>Database</strong><br/>MongoDB<br/>Mongoose</td>
<td align="center"><strong>Authentication</strong><br/>JWT<br/>bcryptjs</td>
</tr>
</table>
</div>

## How It Works

<div align="center">
<strong>01 &nbsp; Sign in or create an account</strong>
<br/>
↓
<br/>
<strong>02 &nbsp; Add and manage personal tasks</strong>
<br/>
↓
<br/>
<strong>03 &nbsp; Task data is saved in MongoDB</strong>
</div>

## Getting Started

<details>
<summary><strong>01 · Clone the repository</strong></summary>

```bash
git clone https://github.com/smlsamiksha/Todoweb.git
cd Todoweb
```
</details>

<details>
<summary><strong>02 · Set up the backend</strong></summary>

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend:

```bash
npm run dev
```
</details>

<details>
<summary><strong>03 · Set up the frontend</strong></summary>

Open another terminal from the project folder:

```bash
cd client
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.
</details>

## Security

- Each task is associated with the user who created it.
- The backend checks task ownership before allowing task operations.
- Passwords are hashed using bcryptjs.
- Authentication uses a JWT stored in an HTTP-only cookie.

## Testing

<details>
<summary><strong>Backend tests</strong></summary>

```bash
cd server
npm test
```
</details>

<details>
<summary><strong>Frontend tests</strong></summary>

```bash
cd client
npm test
```
</details>

---

<div align="center">

**Developed by Samiksha**

GetFly Technologies · Internship Development Assignment

</div>
