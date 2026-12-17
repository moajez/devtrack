const Project = require('../models/Project');
const Task = require('../models/Task');
const Comment = require('../models/Comment');
const { enrichProjectsWithStats } = require('../utils/projectStats');

/**
 * GET /api/dashboard
 * Returns overall statistics, enriched projects, and tasks for the board.
 */
const getDashboardSummary = async (req, res) => {
  const userId = req.user._id;

  const [projects, tasks] = await Promise.all([
    Project.find({ owner: userId }).sort({ createdAt: -1 }),
    Task.find({ createdBy: userId })
      .populate('project', 'name color category')
      .populate('assignee', 'name email avatarColor')
      .sort({ createdAt: -1 }),
  ]);

  const enrichedProjects = await enrichProjectsWithStats(projects);

  const totalProjects = projects.length;
  const totalTasks = tasks.length;
  const todoTasks = tasks.filter((t) => t.status === 'Todo').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const bugCount = tasks.filter((t) => t.issueType === 'Bug').length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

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

  res.json({
    stats: {
      totalProjects,
      totalTasks,
      todoTasks,
      inProgressTasks,
      completedTasks,
      bugCount,
      completionRate,
    },
    projects: enrichedProjects,
    tasks: enrichedTasks,
  });
};

module.exports = { getDashboardSummary };
