const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Comment = require('../models/Comment');

const DEMO_EMAIL = 'moajez@devtrack.dev';
const DEMO_PASSWORD = 'password123';

/**
 * Create (or optionally reset) the demo user and sample projects/tasks/comments.
 */
const seedDemoWorkspace = async ({ resetExisting = false } = {}) => {
  let user = await User.findOne({ email: DEMO_EMAIL });

  if (user && !resetExisting) {
    return { user, seeded: false };
  }

  if (!user) {
    user = await User.create({
      name: 'Moajez Lalani',
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      role: 'Software Developer Intern',
      bio: 'Building full-stack MERN applications with clean architecture and responsive UI.',
      avatarColor: '#635BFF',
    });
  } else {
    await Comment.deleteMany({ author: user._id });
    await Task.deleteMany({ createdBy: user._id });
    await Project.deleteMany({ owner: user._id });
  }

  const projects = await Project.insertMany([
    {
      name: 'DevTrack Website',
      description: 'Build a modern project management platform',
      status: 'Active',
      category: 'Web',
      color: '#635BFF',
      dueDate: new Date('2026-12-28'),
      owner: user._id,
    },
    {
      name: 'AI Assistant',
      description: 'Create an AI chatbot for our platform',
      status: 'Active',
      category: 'AI / ML',
      color: '#3B82F6',
      dueDate: new Date('2026-12-30'),
      owner: user._id,
    },
    {
      name: 'Mobile App',
      description: 'React Native app for task management',
      status: 'Active',
      category: 'Mobile',
      color: '#10B981',
      dueDate: new Date('2027-01-10'),
      owner: user._id,
    },
  ]);

  const [devTrackProj, aiProj, mobileProj] = projects;

  const tasks = await Task.insertMany([
    {
      title: 'Setup project structure',
      description: 'Initialize backend Express API and React Vite workspace folders.',
      status: 'Completed',
      priority: 'Medium',
      issueType: 'Task',
      dueDate: new Date('2026-12-17'),
      project: devTrackProj._id,
      assignee: user._id,
      createdBy: user._id,
    },
    {
      title: 'Create project CRUD APIs',
      description: 'Implement REST endpoints with Mongoose validation and JWT auth.',
      status: 'Completed',
      priority: 'High',
      issueType: 'Feature',
      dueDate: new Date('2026-12-17'),
      project: devTrackProj._id,
      assignee: user._id,
      createdBy: user._id,
    },
    {
      title: 'Design the login page UI',
      description: 'Create clean authentication view with client-side validation.',
      status: 'Todo',
      priority: 'High',
      issueType: 'Feature',
      dueDate: new Date('2026-12-20'),
      project: devTrackProj._id,
      assignee: user._id,
      createdBy: user._id,
    },
    {
      title: 'Build dashboard UI',
      description: 'Implement stats cards, project progress rows, and quick stats ring.',
      status: 'Completed',
      priority: 'High',
      issueType: 'Feature',
      dueDate: new Date('2026-12-18'),
      project: aiProj._id,
      assignee: user._id,
      createdBy: user._id,
    },
    {
      title: 'Configure prompt evaluation pipeline',
      description: 'Set up response quality scoring for assistant replies.',
      status: 'Completed',
      priority: 'Medium',
      issueType: 'Task',
      dueDate: new Date('2026-12-18'),
      project: aiProj._id,
      assignee: user._id,
      createdBy: user._id,
    },
    {
      title: 'Implement task filters',
      description: 'Filter tasks by status, priority, issue type, and keyword search.',
      status: 'In Progress',
      priority: 'Medium',
      issueType: 'Feature',
      dueDate: new Date('2026-12-19'),
      project: aiProj._id,
      assignee: user._id,
      createdBy: user._id,
    },
    {
      title: 'Add comments feature',
      description: 'Allow users to discuss tasks and report bug reproduction steps.',
      status: 'In Progress',
      priority: 'High',
      issueType: 'Feature',
      dueDate: new Date('2026-12-20'),
      project: aiProj._id,
      assignee: user._id,
      createdBy: user._id,
    },
    {
      title: 'Write API tests for projects',
      description: 'Cover CRUD operations, validation errors, and persistence checks.',
      status: 'Todo',
      priority: 'Low',
      issueType: 'Task',
      dueDate: new Date('2026-12-22'),
      project: aiProj._id,
      assignee: user._id,
      createdBy: user._id,
    },
    {
      title: 'Configure mobile navigation stack',
      description: 'Set up tab and stack routes for Projects and Tasks.',
      status: 'Completed',
      priority: 'Medium',
      issueType: 'Task',
      dueDate: new Date('2026-12-16'),
      project: mobileProj._id,
      assignee: user._id,
      createdBy: user._id,
    },
    {
      title: 'Connect JWT auth interceptor',
      description: 'Attach Bearer token automatically on outgoing API calls.',
      status: 'Completed',
      priority: 'High',
      issueType: 'Task',
      dueDate: new Date('2026-12-17'),
      project: mobileProj._id,
      assignee: user._id,
      createdBy: user._id,
    },
    {
      title: 'Sync offline task cache',
      description: 'Persist recent task updates locally before reconnecting.',
      status: 'Completed',
      priority: 'Low',
      issueType: 'Feature',
      dueDate: new Date('2026-12-18'),
      project: mobileProj._id,
      assignee: user._id,
      createdBy: user._id,
    },
    {
      title: 'Fix responsive layout on mobile',
      description: 'Kanban columns overflow horizontally on screens below 390px.',
      status: 'Todo',
      priority: 'Medium',
      issueType: 'Bug',
      dueDate: new Date('2026-12-21'),
      project: mobileProj._id,
      assignee: user._id,
      createdBy: user._id,
    },
  ]);

  const bugTask = tasks.find((t) => t.issueType === 'Bug');
  const filterTask = tasks.find((t) => t.title === 'Implement task filters');

  await Comment.insertMany([
    {
      text: 'Reproduced on iPhone 14 viewport (390px). Needs horizontal snap scroll on mobile Kanban.',
      task: bugTask._id,
      author: user._id,
    },
    {
      text: 'Backend query filters for status, priority, and issueType are tested and working.',
      task: filterTask._id,
      author: user._id,
    },
  ]);

  return { user, projectsCount: projects.length, tasksCount: tasks.length, seeded: true };
};

module.exports = {
  DEMO_EMAIL,
  DEMO_PASSWORD,
  seedDemoWorkspace,
};
