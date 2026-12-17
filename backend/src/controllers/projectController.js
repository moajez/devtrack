const Project = require('../models/Project');
const Task = require('../models/Task');
const Comment = require('../models/Comment');
const { enrichProjectsWithStats } = require('../utils/projectStats');

/**
 * GET /api/projects
 */
const getProjects = async (req, res) => {
  const { search, status, category } = req.query;
  const query = { owner: req.user._id };

  if (status && status !== 'All') {
    query.status = status;
  }
  if (category && category !== 'All') {
    query.category = category;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ name: regex }, { description: regex }];
  }

  const projects = await Project.find(query).sort({ createdAt: -1 });
  const enriched = await enrichProjectsWithStats(projects);

  res.json({ projects: enriched });
};

/**
 * POST /api/projects
 */
const createProject = async (req, res) => {
  const { name, description, status, category, color, dueDate } = req.body;

  const project = await Project.create({
    name,
    description,
    status: status || 'Active',
    category: category || 'Web',
    color: color || '#635BFF',
    dueDate: dueDate || null,
    owner: req.user._id,
  });

  const [enriched] = await enrichProjectsWithStats([project]);
  res.status(201).json({ project: enriched });
};

/**
 * GET /api/projects/:id
 */
const getProjectById = async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  const [enrichedProject] = await enrichProjectsWithStats([project]);
  const tasks = await Task.find({ project: project._id, createdBy: req.user._id })
    .populate('assignee', 'name email avatarColor')
    .sort({ createdAt: -1 });

  res.json({ project: enrichedProject, tasks });
};

/**
 * PUT /api/projects/:id
 */
const updateProject = async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  const { name, description, status, category, color, dueDate } = req.body;
  if (name !== undefined) project.name = name;
  if (description !== undefined) project.description = description;
  if (status !== undefined) project.status = status;
  if (category !== undefined) project.category = category;
  if (color !== undefined) project.color = color;
  if (dueDate !== undefined) project.dueDate = dueDate || null;

  await project.save();
  const [enriched] = await enrichProjectsWithStats([project]);
  res.json({ project: enriched });
};

/**
 * DELETE /api/projects/:id
 * Cascades deletion to tasks and task comments belonging to the project.
 */
const deleteProject = async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  const projectTasks = await Task.find({ project: project._id }).select('_id');
  const taskIds = projectTasks.map((t) => t._id);

  if (taskIds.length > 0) {
    await Comment.deleteMany({ task: { $in: taskIds } });
    await Task.deleteMany({ _id: { $in: taskIds } });
  }

  await project.deleteOne();
  res.json({ message: 'Project and associated tasks deleted successfully', id: req.params.id });
};

module.exports = {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
};
