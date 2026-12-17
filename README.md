# DevTrack — Project & Issue Management Platform

## 1. Project Introduction

**DevTrack** is a full-stack **MERN** (MongoDB, Express.js, React, Node.js) project and issue management application designed for developers and small teams to organize projects, track task progress, report software bugs, and collaborate through task comments.

---

## 2. Problem Statement

Early-stage software teams and student developers often juggle spreadsheets, chat messages, and sticky notes to track project milestones and bug reports. Without a structured system, it is difficult to see overall completion percentages, filter overdue or high-priority bugs, or keep task discussions tied to the codebase. **DevTrack** solves this by providing a unified dashboard, project-level progress tracking, Kanban and table task views, and validated REST APIs backed by persistent MongoDB storage.

---

## 3. Features and Functionality

| Feature | Functionality |
| --- | --- |
| **Dashboard Overview** | KPI cards for Total Projects, Total Tasks, In Progress, and Completed tasks; My Projects progress bars; Quick Stats completion ring; Kanban Task Board |
| **Project Management** | Create, view, edit, search, filter by status, and delete projects (cascades cleanup to tasks and comments) |
| **Project Details** | Dedicated project page with status breakdown (`Todo`, `In Progress`, `Completed`, `Bugs`), progress bar, and scoped Kanban board |
| **Task & Bug Management** | Create, edit, and delete tasks categorized as `Task`, `Bug`, or `Feature` with due dates and descriptions |
| **Status & Priority Tracking** | Track status (`Todo`, `In Progress`, `Completed`) and priority (`Low`, `Medium`, `High`) |
| **Search & Filters** | Live search and multi-filter toolbar by status, priority, issue type, and project, plus List/Board view toggle |
| **Task Comments** | Add and delete MongoDB-persisted comments on tasks for updates and bug reproduction steps |
| **Authentication & Account** | JWT + `bcryptjs` registration and login, editable developer profile, workspace preferences, and password update |

---

## 4. Technologies Used

| Layer | Technology |
| --- | --- |
| **Frontend** | React, Vite, React Router DOM, Axios, Lucide React |
| **Styling** | Tailwind CSS v4 |
| **Backend** | Node.js, Express.js v5 |
| **Database & ODM** | MongoDB / MongoDB Atlas, Mongoose |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Validation** | `express-validator`, centralized Express error middleware |
| **API Testing** | `node:test`, `supertest`, Postman |
| **Version Control** | Git & GitHub |

---

## 5. Application Architecture

```text
React Frontend (Vite + Tailwind CSS)
  ├── Pages: Dashboard · Projects · Project Details · My Tasks · Profile · Settings
  └── Axios Client (JWT Bearer Interceptor)
          │
          ▼  REST API (/api/*)
Node.js + Express.js Backend
  ├── Routes: /api/auth · /api/dashboard · /api/projects · /api/tasks
  ├── Middleware: JWT protect · express-validator · errorHandler
  └── Controllers & Aggregation Helpers
          │
          ▼  Mongoose ODM
MongoDB / MongoDB Atlas
  └── Collections: users · projects · tasks · comments
```

For full database schemas, indexing, and security details, see [docs/architecture.md](./docs/architecture.md).

### Repository Structure

```text
devtrack/
├── frontend/          # React + Vite + Tailwind CSS application
├── backend/           # Node.js + Express + Mongoose REST API & tests
├── screenshots/       # Application screenshots
├── docs/
│   ├── architecture.md
│   ├── code0-usage.md
│   └── testing-report.md
├── postman/           # Postman API collection
├── .env.example       # Combined environment variable reference
├── .gitignore
└── README.md
```

---

## 6. Screenshots

### Dashboard
![DevTrack Dashboard](./screenshots/dashboard.png)

### Projects Management
![DevTrack Projects](./screenshots/projects.png)

### My Tasks & Issues (Search, Filters & Inline Status)
![DevTrack My Tasks](./screenshots/tasks.png)

### Task Details & Comments Modal
![DevTrack Task Detail Modal](./screenshots/task-detail-modal.png)

### Login Screen
![DevTrack Login](./screenshots/login.png)

---

## 7. Installation and Setup Instructions

### Prerequisites
- Node.js 18+ (verified on Node.js v22)
- MongoDB Atlas URI or local MongoDB instance (`mongodb://127.0.0.1:27017`)

### Step 1: Clone the Repository
```bash
git clone <your-public-github-repo-url>
cd devtrack
```

### Step 2: Configure Environment Variables
Never commit `.env` files, MongoDB credentials, or JWT secrets. Copy the example files and fill in your values:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

See [.env.example](./.env.example) for the complete list of variables:
- `PORT` (default `5001`)
- `MONGO_URI` (MongoDB Atlas connection string or local MongoDB URI)
- `JWT_SECRET` (strong random secret for signing JWTs)
- `JWT_EXPIRES_IN` (e.g., `7d`)
- `CLIENT_URL` (frontend origin, e.g., `http://localhost:5173`)
- `VITE_API_URL` (backend base API URL, e.g., `http://localhost:5001/api`)

### Step 3: Install Dependencies & Seed Demo Data
```bash
cd backend
npm install
npm run seed   # Optional: creates demo user moajez@devtrack.dev / password123

cd ../frontend
npm install
```

---

## 8. How to Run Frontend and Backend

Run the backend and frontend in separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5001)
cd backend
npm run dev

# Terminal 2 — Frontend React App (http://localhost:5173)
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser. You can register a new account or click **"Try Demo Workspace (moajez@devtrack.dev)"** on the login page if you ran `npm run seed`.

---

## 9. API Documentation

A ready-to-import Postman collection is available at [postman/DevTrack_API.postman_collection.json](./postman/DevTrack_API.postman_collection.json).

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/health` | API & MongoDB connection health check | Public |
| `POST` | `/api/auth/register` | Register user & return JWT | Public |
| `POST` | `/api/auth/login` | Authenticate user & return JWT | Public |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Bearer |
| `PUT` | `/api/auth/profile` | Update user profile & workspace preferences | Bearer |
| `PUT` | `/api/auth/password` | Change password (`currentPassword` verified) | Bearer |
| `GET` | `/api/dashboard` | Aggregated stats, enriched projects & board tasks | Bearer |
| `GET` | `/api/projects` | List projects (`?search=`, `?status=`, `?category=`) | Bearer |
| `POST` | `/api/projects` | Create a new project | Bearer |
| `GET` | `/api/projects/:id` | Get single project & its tasks | Bearer |
| `PUT` | `/api/projects/:id` | Update project fields | Bearer |
| `DELETE` | `/api/projects/:id` | Delete project & cascade delete tasks/comments | Bearer |
| `GET` | `/api/tasks` | Filter tasks (`?search=`, `?status=`, `?priority=`, `?issueType=`, `?projectId=`) | Bearer |
| `POST` | `/api/tasks` | Create task or bug report | Bearer |
| `GET` | `/api/tasks/:id` | Get task details & comments | Bearer |
| `PUT` | `/api/tasks/:id` | Update task status, priority, type, or details | Bearer |
| `DELETE` | `/api/tasks/:id` | Delete task & its comments | Bearer |
| `GET` | `/api/tasks/:id/comments` | List comments for a task | Bearer |
| `POST` | `/api/tasks/:id/comments` | Add a comment to a task | Bearer |
| `DELETE` | `/api/tasks/:taskId/comments/:commentId` | Delete a comment authored by current user | Bearer |

---

## 10. Testing Details

Run the automated backend integration and MongoDB persistence test suite (`node:test` + `supertest`):

```bash
cd backend
npm test
```

Latest verified run: **12/12 tests passed** (`0` failures), covering:
- Health & MongoDB connectivity check
- Invalid form submissions (`400`), duplicate email registration (`409`), invalid credentials (`401`), and missing Bearer token (`401`)
- Project creation, updating, malformed ObjectId handling (`400`), cascade deletion, and MongoDB persistence
- Task creation, completion status transitions, dashboard completion percentage updates, multi-criteria search/filtering, and comment validation/CRUD

Full API test cases, live browser workflow checks, and bugs fixed during testing are documented in [docs/testing-report.md](./docs/testing-report.md).

---

## 11. Code0 AI Development Experience

Genuine interactions with the **Code0 VS Code Extension** (3–5 documented activities covering prompts, outputs, and independent verification) are logged in [docs/code0-usage.md](./docs/code0-usage.md).

---

## 12. Known Limitations

- **Single-User Workspace Scope**: Projects and tasks are scoped per authenticated user rather than shared across multi-member teams.
- **No Pointer Drag-and-Drop on Kanban**: Task statuses update via quick-complete checkboxes, the My Tasks inline status dropdown, or the Task Details modal.
- **Static Notification Preview**: The header notification bell surfaces static workspace tips rather than real-time push alerts.
- **No Server-Side Pagination**: All user projects and tasks load in a single response, suitable for small/medium workspaces.
