# DevTrack System Architecture

## 1. High-Level MERN Architecture

```text
┌────────────────────────────────────────────────────────────────────┐
│                    React Frontend (Vite + Tailwind)                │
│  Pages: Dashboard · Projects · ProjectDetails · MyTasks · Profile  │
│  State: AuthContext (JWT) · ToastContext · Component Local State   │
│  HTTP Client: Axios (src/services/api.js) w/ Bearer Interceptor    │
└──────────────────────────────────┬─────────────────────────────────┘
                                   │ REST / JSON over HTTP(S)
                                   ▼
┌────────────────────────────────────────────────────────────────────┐
│                    Node.js + Express.js Backend                    │
│  Routes: /api/auth · /api/dashboard · /api/projects · /api/tasks   │
│  Middleware: JWT protect · express-validator · Global errorHandler │
│  Controllers: Auth · Dashboard · Project · Task · Comment          │
└──────────────────────────────────┬─────────────────────────────────┘
                                   │ Mongoose ODM
                                   ▼
┌────────────────────────────────────────────────────────────────────┐
│                      MongoDB / MongoDB Atlas                       │
│  Collections: users · projects · tasks · comments                  │
└────────────────────────────────────────────────────────────────────┘
```

## 2. Database Schema Design

### `users`
| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `name` | String | Required, 2–60 chars |
| `email` | String | Required, unique, lowercase |
| `password` | String | Required, min 6 chars, hashed via `bcryptjs` (`select: false`) |
| `role` | String | Default `"Software Developer"` |
| `bio` | String | Optional, max 300 chars |
| `avatarColor` | String | Hex color for initials badge |
| `preferences` | Object | `emailNotifications`, `defaultTaskView`, `compactMode` |

### `projects`
| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `name` | String | Required, 2–100 chars |
| `description` | String | Required, 4–500 chars |
| `status` | Enum | `Active`, `On Hold`, `Completed` |
| `category` | Enum | `Web`, `AI / ML`, `Mobile`, `Backend`, `DevOps`, `Other` |
| `color` | String | Accent hex color |
| `dueDate` | Date | Optional target date |
| `owner` | ObjectId | Ref `User`, indexed |

### `tasks`
| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `title` | String | Required, 2–140 chars |
| `description` | String | Optional, max 1500 chars |
| `status` | Enum | `Todo`, `In Progress`, `Completed` |
| `priority` | Enum | `Low`, `Medium`, `High` |
| `issueType` | Enum | `Task`, `Bug`, `Feature` |
| `dueDate` | Date | Optional |
| `project` | ObjectId | Ref `Project`, indexed |
| `assignee` | ObjectId | Ref `User` |
| `createdBy` | ObjectId | Ref `User`, indexed |

### `comments`
| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `text` | String | Required, 1–1000 chars |
| `task` | ObjectId | Ref `Task`, indexed |
| `author` | ObjectId | Ref `User` |

## 3. Security & Error Handling Flow
- **Password Security**: `bcryptjs` (salt rounds: 10) hashes passwords in a Mongoose `pre('save')` hook; `password` is excluded by default (`select: false`) and stripped in `toSafeObject()`.
- **Route Protection**: `protect` middleware verifies `Authorization: Bearer <token>` via `jsonwebtoken` and enforces ownership scoping (`owner: req.user._id`, `createdBy: req.user._id`) on all project/task queries.
- **Validation & Normalization**: `express-validator` returns `400` with `{ message, errors: [{ field, message }] }`. `errorMiddleware.js` normalizes Mongoose `CastError` (`400`), `ValidationError` (`400`), and duplicate key errors (`409`).
