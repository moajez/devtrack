const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'devtrack_test_secret_key';
process.env.MONGO_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/devtrack_test';

const app = require('../src/app');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Project = require('../src/models/Project');
const Task = require('../src/models/Task');
const Comment = require('../src/models/Comment');

describe('DevTrack REST API Integration & Persistence Tests', () => {
  let token;
  let userId;
  let projectId;
  let taskId;
  let commentId;

  before(async () => {
    await connectDB(process.env.MONGO_URI);
    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      Task.deleteMany({}),
      Comment.deleteMany({}),
    ]);
  });

  after(async () => {
    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      Task.deleteMany({}),
      Comment.deleteMany({}),
    ]);
    await mongoose.disconnect();
  });

  it('GET /api/health returns service and database status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.database, 'connected');
  });

  it('POST /api/auth/register rejects invalid inputs with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });
    assert.equal(res.status, 400);
    assert.ok(Array.isArray(res.body.errors));
    assert.ok(res.body.errors.length >= 2);
  });

  it('POST /api/auth/register creates a new user and returns JWT', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test Developer',
      email: 'testdev@devtrack.dev',
      password: 'secret123',
    });
    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'testdev@devtrack.dev');
    assert.equal(res.body.user.password, undefined);
    token = res.body.token;
    userId = res.body.user.id;
  });

  it('POST /api/auth/register prevents duplicate email with 409', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Another Name',
      email: 'testdev@devtrack.dev',
      password: 'secret123',
    });
    assert.equal(res.status, 409);
  });

  it('POST /api/auth/login authenticates valid credentials and rejects wrong password', async () => {
    const badRes = await request(app).post('/api/auth/login').send({
      email: 'testdev@devtrack.dev',
      password: 'wrongpassword',
    });
    assert.equal(badRes.status, 401);

    const goodRes = await request(app).post('/api/auth/login').send({
      email: 'testdev@devtrack.dev',
      password: 'secret123',
    });
    assert.equal(goodRes.status, 200);
    assert.ok(goodRes.body.token);
  });

  it('GET /api/projects rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/projects');
    assert.equal(res.status, 401);
  });

  it('POST /api/projects rejects invalid payload and creates valid project persisted in MongoDB', async () => {
    const invalidRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'X', description: 'no' });
    assert.equal(invalidRes.status, 400);

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'DevTrack Core API',
        description: 'Backend REST API and MongoDB persistence layer',
        category: 'Backend',
        status: 'Active',
      });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.project.name, 'DevTrack Core API');
    projectId = createRes.body.project._id;

    // Verify persistence directly in MongoDB
    const persisted = await Project.findById(projectId);
    assert.ok(persisted);
    assert.equal(String(persisted.owner), String(userId));
  });

  it('PUT /api/projects/:id updates project and handles malformed IDs', async () => {
    const badIdRes = await request(app)
      .put('/api/projects/not-a-valid-object-id')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated' });
    assert.equal(badIdRes.status, 400);

    const updateRes = await request(app)
      .put(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'DevTrack Core API v2', status: 'Active' });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.project.name, 'DevTrack Core API v2');
  });

  it('POST /api/tasks creates tasks, validates invalid inputs, and updates progress', async () => {
    const invalidTask = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'A', project: projectId, priority: 'Urgent' });
    assert.equal(invalidTask.status, 400);

    const createTask = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Fix JWT expiration bug',
        description: 'Token refresh fails when clock skew occurs.',
        status: 'Todo',
        priority: 'High',
        issueType: 'Bug',
        project: projectId,
      });
    assert.equal(createTask.status, 201);
    assert.equal(createTask.body.task.issueType, 'Bug');
    taskId = createTask.body.task._id;

    // Transition task to Completed
    const completeRes = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Completed' });
    assert.equal(completeRes.status, 200);
    assert.equal(completeRes.body.task.status, 'Completed');

    // Verify dashboard stats reflect 100% completion
    const dashRes = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(dashRes.status, 200);
    assert.equal(dashRes.body.stats.totalProjects, 1);
    assert.equal(dashRes.body.stats.totalTasks, 1);
    assert.equal(dashRes.body.stats.completedTasks, 1);
    assert.equal(dashRes.body.stats.completionRate, 100);
  });

  it('GET /api/tasks supports search and status/priority filters', async () => {
    const matchRes = await request(app)
      .get('/api/tasks?status=Completed&priority=High&search=JWT')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(matchRes.status, 200);
    assert.equal(matchRes.body.tasks.length, 1);

    const emptyRes = await request(app)
      .get('/api/tasks?status=Todo')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(emptyRes.status, 200);
    assert.equal(emptyRes.body.tasks.length, 0);
  });

  it('Task comments support creation, validation, and deletion', async () => {
    const emptyComment = await request(app)
      .post(`/api/tasks/${taskId}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ text: '   ' });
    assert.equal(emptyComment.status, 400);

    const addComment = await request(app)
      .post(`/api/tasks/${taskId}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ text: 'Verified fix with integration test.' });
    assert.equal(addComment.status, 201);
    commentId = addComment.body.comment._id;

    const listComments = await request(app)
      .get(`/api/tasks/${taskId}/comments`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(listComments.status, 200);
    assert.equal(listComments.body.comments.length, 1);

    const delComment = await request(app)
      .delete(`/api/tasks/${taskId}/comments/${commentId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delComment.status, 200);
  });

  it('DELETE /api/projects/:id cascades deletion to tasks in MongoDB', async () => {
    const delRes = await request(app)
      .delete(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delRes.status, 200);

    const remainingTasks = await Task.countDocuments({ project: projectId });
    assert.equal(remainingTasks, 0);
  });
});
