const Task = require('../models/Task');
const Project = require('../models/Project');
const Comment = require('../models/Comment');

/**
 * GET /api/tasks
 */
const getTasks = async (req, res) => {
  const { search, status, priority, issueType, projectId } = req.query;
  const query = { createdBy: req.user._id };

  if (status && status !== 'All') query.status = status;
  if (priority && priority !== 'All') query.priority = priority;
  if (issueType && issueType !== 'All') query.issueType = issueType;
  if (projectId && projectId !== 'All') query.project = projectId;

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ title: regex }, { description: regex }];
  }

  const tasks = await Task.find(query)
    .populate('project', 'name color category')
    .populate('assignee', 'name email avatarColor')
    .sort({ createdAt: -1 });

  const taskIds = tasks.map((t) => t._id);
  const commentCounts = taskIds.length
    ? await Comment.aggregate([
        { $match: { task: { $in: taskIds } } },
        { $group: { _id: '$task', count: { $sum: 1 } } },
      ])
    : [];

  const countMap = new Map(commentCounts.map((c) => [String(c._id), c.count]));
  const enrichedTasks = tasks.map((t) => ({
    ...t.toObject(),
    commentCount: countMap.get(String(t._id)) || 0,
  }));

  res.json({ tasks: enrichedTasks });
};

/**
 * POST /api/tasks
 */
const createTask = async (req, res) => {
  const { title, description, status, priority, issueType, dueDate, project } = req.body;

  const targetProject = await Project.findOne({ _id: project, owner: req.user._id });
  if (!targetProject) {
    res.status(404);
    throw new Error('Target project not found');
  }

  const task = await Task.create({
    title,
    description: description || '',
    status: status || 'Todo',
    priority: priority || 'Medium',
    issueType: issueType || 'Task',
    dueDate: dueDate || null,
    project: targetProject._id,
    assignee: req.user._id,
    createdBy: req.user._id,
  });

  const populated = await Task.findById(task._id)
    .populate('project', 'name color category')
    .populate('assignee', 'name email avatarColor');

  res.status(201).json({
    task: {
      ...populated.toObject(),
      commentCount: 0,
    },
  });
};

/**
 * GET /api/tasks/:id
 */
const getTaskById = async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, createdBy: req.user._id })
    .populate('project', 'name color category')
    .populate('assignee', 'name email avatarColor');

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const comments = await Comment.find({ task: task._id })
    .populate('author', 'name email avatarColor')
    .sort({ createdAt: 1 });

  res.json({
    task: {
      ...task.toObject(),
      commentCount: comments.length,
    },
    comments,
  });
};

/**
 * PUT /api/tasks/:id
 */
const updateTask = async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, createdBy: req.user._id });
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const { title, description, status, priority, issueType, dueDate, project } = req.body;

  if (project !== undefined && String(project) !== String(task.project)) {
    const targetProject = await Project.findOne({ _id: project, owner: req.user._id });
    if (!targetProject) {
      res.status(404);
      throw new Error('Target project not found');
    }
    task.project = targetProject._id;
  }

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;
  if (priority !== undefined) task.priority = priority;
  if (issueType !== undefined) task.issueType = issueType;
  if (dueDate !== undefined) task.dueDate = dueDate || null;

  await task.save();

  const populated = await Task.findById(task._id)
    .populate('project', 'name color category')
    .populate('assignee', 'name email avatarColor');
  const commentCount = await Comment.countDocuments({ task: task._id });

  res.json({
    task: {
      ...populated.toObject(),
      commentCount,
    },
  });
};

/**
 * DELETE /api/tasks/:id
 */
const deleteTask = async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, createdBy: req.user._id });
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  await Comment.deleteMany({ task: task._id });
  await task.deleteOne();

  res.json({ message: 'Task deleted successfully', id: req.params.id });
};

module.exports = {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
};
