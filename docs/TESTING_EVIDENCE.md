# DevTrack Testing Evidence

## 1. Automated Backend Integration & Persistence Tests (`backend/tests/api.test.js`)

Run command:
```bash
cd backend && npm test
```

Covered scenarios:
1. **Health & MongoDB Connectivity**: `GET /api/health` confirms `database: "connected"`.
2. **Invalid Registration / Form Validation (`400`)**: Rejects short names, invalid emails, and passwords shorter than 6 characters with structured field errors.
3. **Authentication (`201`, `200`, `401`, `409`)**: Registers user with bcrypt-hashed password, blocks duplicate emails (`409`), authenticates valid login, rejects wrong password (`401`), and protects private routes without a Bearer token (`401`).
4. **Creating & Updating Projects + MongoDB Persistence**: Rejects invalid project payloads (`400`), creates project (`201`), verifies document exists in MongoDB `projects` collection, updates project (`200`), and rejects malformed ObjectIds (`400`).
5. **Creating & Completing Tasks**: Rejects invalid task payloads (`400`), creates task/bug (`201`), updates status to `Completed` (`200`), and confirms dashboard `completionRate` updates to `100%`.
6. **Search & Filtering**: Filters tasks via `GET /api/tasks?status=Completed&priority=High&search=JWT`.
7. **Task Comments**: Validates against blank comments (`400`), posts comment (`201`), lists comments (`200`), and deletes comment (`200`).
8. **Cascade Delete**: Deleting a project via `DELETE /api/projects/:id` deletes all associated tasks from MongoDB.

## 2. Postman Manual Verification Checklist

Import `postman/DevTrack_API.postman_collection.json`:
- [ ] Run `Auth - Login` (automatically stores `{{token}}` collection variable)
- [ ] Run `Projects - Create` and `Projects - Update`
- [ ] Run `Tasks - Create` and `Tasks - Filter & Search`
- [ ] Run `Tasks - Add Comment`
- [ ] Verify documents in MongoDB (`mongosh` or MongoDB Atlas Data Explorer)
