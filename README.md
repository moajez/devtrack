# DevTrack — Project & Issue Management Platform

DevTrack is a full-stack **MERN** (MongoDB, Express.js, React, Node.js) project and issue tracking platform built for managing software projects, prioritizing tasks, reporting bugs, and tracking real-time completion progress.

---

## Features

- **Dashboard Overview**: Real-time KPI cards (Total Projects, Total Tasks, In Progress, Completed), project progress bars, Quick Stats completion donut chart, and an interactive 3-column Kanban Task Board (`Todo`, `In Progress`, `Completed`).
- **Project Management**: Create, edit, search, filter, and delete projects with category tags, target dates, accent colors, and cascade cleanup of associated tasks and comments.
- **Task & Bug Management**: Create, update, and delete tasks or bug reports (`Task`, `Bug`, `Feature`) with priority levels (`Low`, `Medium`, `High`) and due dates.
- **Search & Multi-Criteria Filtering**: Filter tasks by keyword search, status, priority, issue type, and project on both the Dashboard and My Tasks views.
- **Task Comments**: Discuss tasks and record bug reproduction steps with persisted MongoDB comments.
- **JWT Authentication & Account Settings**: Secure user registration and login with `bcryptjs` password hashing, JWT Bearer tokens, editable developer profile, and password updates.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, React Router, Axios, Lucide React |
| Styling | Tailwind CSS v4 |
| Backend | Node.js, Express.js (v5) |
| Database & ODM | MongoDB / MongoDB Atlas + Mongoose |
| Authentication | JSON Web Tokens (`jsonwebtoken`) + `bcryptjs` |
| Validation | `express-validator` + centralized error middleware |
| API Testing | `node:test` + `supertest`, Postman collection included |

---

## Architecture

```text
React Frontend (Vite + Tailwind CSS)
  ├── Dashboard · Projects · Project Details · My Tasks · Profile · Settings
  └── Axios HTTP Client (Bearer JWT Interceptor)
          │
          ▼  REST API (/api/*)
Node.js + Express.js Backend
  ├── Routes (authRoutes, projectRoutes, taskRoutes, dashboardRoutes)
  ├── Middleware (JWT protect, express-validator, errorHandler)
  └── Controllers (Business logic & aggregation)
          │
          ▼  Mongoose ODM
MongoDB / MongoDB Atlas
  └── Collections: users, projects, tasks, comments
```

### Folder Structure

```text
devtrack/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/api.test.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/api.js
│   │   ├── utils/formatters.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── postman/DevTrack_API.postman_collection.json
├── docs/
│   ├── CODE0_REPORT.md
│   ├── TESTING_EVIDENCE.md
│   └── screenshots/
└── README.md
```

---

## Installation & Setup

### Prerequisites
- Node.js 18+ (tested with Node.js v22)
- MongoDB Atlas cluster or local MongoDB (`mongodb://127.0.0.1:27017`)

### 1. Configure Environment Variables

**Backend (`backend/.env`)** — copy from `backend/.env.example`:
```env
PORT=5001
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/devtrack?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**Frontend (`frontend/.env`)** — copy from `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5001/api
```
*(In local development, Vite also proxies `/api` to `http://localhost:5001` via `vite.config.js`.)*

### 2. Install Dependencies & Seed Demo Data

```bash
# Backend
cd backend
npm install
npm run seed   # Optional: creates demo user moajez@devtrack.dev / password123

# Frontend
cd ../frontend
npm install
```

### 3. Run Frontend and Backend

```bash
# Terminal 1 — Start Express API (http://localhost:5001)
cd backend
npm run dev

# Terminal 2 — Start Vite React App (http://localhost:5173)
cd frontend
npm run dev
```

---

## API Reference & Postman

Import [DevTrack_API.postman_collection.json](./postman/DevTrack_API.postman_collection.json) into Postman to test all endpoints interactively.

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Service & MongoDB connection check | Public |
| `POST` | `/api/auth/register` | Register a new user | Public |
| `POST` | `/api/auth/login` | Login and receive JWT | Public |
| `GET` | `/api/auth/me` | Get authenticated user | Bearer |
| `PUT` | `/api/auth/profile` | Update profile & preferences | Bearer |
| `PUT` | `/api/auth/password` | Change password | Bearer |
| `GET` | `/api/dashboard` | Dashboard KPIs, projects & board tasks | Bearer |
| `GET` | `/api/projects` | List projects (`?search=`, `?status=`) | Bearer |
| `POST` | `/api/projects` | Create project | Bearer |
| `GET` | `/api/projects/:id` | Project details & tasks | Bearer |
| `PUT` | `/api/projects/:id` | Update project | Bearer |
| `DELETE` | `/api/projects/:id` | Delete project & cascade tasks/comments | Bearer |
| `GET` | `/api/tasks` | Filter/search tasks | Bearer |
| `POST` | `/api/tasks` | Create task or bug | Bearer |
| `GET` | `/api/tasks/:id` | Task details & comments | Bearer |
| `PUT` | `/api/tasks/:id` | Update task status/priority/fields | Bearer |
| `DELETE` | `/api/tasks/:id` | Delete task & its comments | Bearer |
| `POST` | `/api/tasks/:id/comments` | Add comment to task | Bearer |
| `DELETE` | `/api/tasks/:taskId/comments/:commentId` | Delete comment | Bearer |

---

## Testing Evidence

Run the automated backend integration and MongoDB persistence test suite:

```bash
cd backend
npm test
```

See [docs/TESTING_EVIDENCE.md](./docs/TESTING_EVIDENCE.md) for the full list of verified scenarios (project CRUD, task completion, invalid submissions, API error codes, and MongoDB persistence).

---

## Screenshots

Screenshots captured from the running DevTrack application are stored in `docs/screenshots/`:
- `docs/screenshots/dashboard.png` — Main Dashboard with KPI cards, My Projects, Quick Stats, and Task Board
- `docs/screenshots/projects.png` — Projects management grid
- `docs/screenshots/tasks.png` — My Tasks & Issues filterable view

---

## Code0 Usage Documentation

See [docs/CODE0_REPORT.md](./docs/CODE0_REPORT.md) to document your genuine Code0 VS Code Extension interactions, outputs, and independent verifications during development.
