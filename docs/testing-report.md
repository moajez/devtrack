# DevTrack Testing Report

## 1. Automated Backend Integration & MongoDB Persistence Tests

Suite: `backend/tests/api.test.js` (`node:test` + `supertest` against live MongoDB)  
Run command:
```bash
cd backend && npm test
```

Latest observed result: **12/12 tests passed** (`0` failed, `0` skipped, `334.9ms` test suite).

### APIs & Scenarios Tested
| # | Test Case | Endpoint / Operation | Verified Outcome |
| --- | --- | --- | --- |
| 1 | Service & DB Health | `GET /api/health` | `200`, `status: "ok"`, `database: "connected"` |
| 2 | Invalid Registration Input | `POST /api/auth/register` | `400`, structured field validation errors |
| 3 | User Registration & JWT | `POST /api/auth/register` | `201`, JWT returned, password omitted |
| 4 | Duplicate Email Prevention | `POST /api/auth/register` | `409`, conflict error message |
| 5 | Login & Wrong Password | `POST /api/auth/login` | `200` on valid password, `401` on invalid password |
| 6 | Unauthenticated Access Guard | `GET /api/projects` | `401` when Bearer token is missing |
| 7 | Project Validation & Persistence | `POST /api/projects` | `400` on invalid payload; `201` + verified in MongoDB `projects` collection |
| 8 | Project Update & Malformed ID | `PUT /api/projects/:id` | `400` on malformed ObjectId; `200` on valid update |
| 9 | Task CRUD & Completion Rate | `POST/PUT /api/tasks`, `GET /api/dashboard` | `400` on invalid priority/title; `201` create, `200` complete, `completionRate: 100` |
| 10 | Task Search & Multi-Filter | `GET /api/tasks?status=...&priority=...&search=...` | Returns matching filtered tasks accurately |
| 11 | Task Comments CRUD & Validation | `POST/GET/DELETE /api/tasks/:id/comments` | `400` on blank comment, `201` create, `200` list & delete |
| 12 | Cascade Delete Persistence | `DELETE /api/projects/:id` | `200`, removes project and verifies `0` orphan tasks in MongoDB |

---

## 2. End-to-End Frontend Workflows Tested (Live Browser)

Tested on `http://localhost:5173` connected to Express (`:5001`) and MongoDB:
1. **Authentication Workflow**: Signed in via Demo Workspace (`moajez@devtrack.dev`) and verified redirect to Dashboard with toast confirmation and user badge.
2. **Dashboard Overview**: Verified KPI stat cards (`3` Total Projects, `12` Total Tasks, `2` In Progress, `7` Completed), My Projects progress bars (`67%`, `40%`, `75%`), Quick Stats completion ring (`58%`), and 3-column Task Board.
3. **Task Details & Comments**: Opened `"Design the login page UI"`, posted `"Verified live UI comment"`, observed live comment count increment (`Comments (1)`) and badge update on Dashboard & My Tasks.
4. **Projects Search & Status Filtering**: Verified live search (`"AI"` -> `AI Assistant`), `On Hold` empty state, and `Active`/`All` restoration.
5. **My Tasks Search, Filters & View Toggle**: Verified filtering by keyword, `Status`, `Priority`, `Issue Type`, and `Project`, plus switching between List View and Kanban Board View with zero console or network errors.

---

## 3. Bugs Found & Fixed During Testing

1. **Test Module Import Path (`backend/tests/api.test.js`)**: Initial test run failed with `Cannot find module '../models/User'` because tests live in `backend/tests/`. Fixed to `../src/models/*` and verified `12/12` passing tests.
2. **KPI StatCard Label Truncation (`frontend/src/components/StatCard.jsx`)**: At `1280x900`, labels truncated (`Total P...`, `In Prog...`). Fixed spacing, sparkline width, and `whitespace-nowrap` so all 4 labels render cleanly.
3. **My Tasks Filter Alignment & Wrapping (`frontend/src/pages/MyTasksPage.jsx`)**: Search icon sat slightly low when `<select>` filters wrapped onto two lines, and singular comments read `"1 comments"`. Fixed flex layout with uniform `h-10` controls, `whitespace-nowrap` on status/date cells, and singular/plural `"1 comment"` formatting.

---

## 4. Known Limitations

- **Single-User Workspace Scope**: Projects and tasks are scoped to the authenticated user (`owner` / `createdBy`); multi-user team invitations and role-based permissions are not implemented yet.
- **No Drag-and-Drop on Kanban**: Task status transitions are performed via quick-complete checkboxes, the My Tasks inline status dropdown, or the Task Detail modal rather than pointer drag-and-drop.
- **Basic Notification Popover**: The header bell displays static workspace tips rather than real-time WebSocket/email notifications.
- **Pagination**: Current list and board views load all user projects/tasks at once, which works well for small-to-medium workspaces and would benefit from server-side pagination at larger scale.
