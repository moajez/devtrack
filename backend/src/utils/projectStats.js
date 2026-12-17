const mongoose = require('mongoose');
const Task = require('../models/Task');

/**
 * Compute per-project task counts and completion percentages for a list of projects.
 */
const enrichProjectsWithStats = async (projects) => {
  if (!projects.length) return [];

  const projectIds = projects.map((p) => new mongoose.Types.ObjectId(p._id));
  const stats = await Task.aggregate([
    { $match: { project: { $in: projectIds } } },
    {
      $group: {
        _id: '$project',
        taskCount: { $sum: 1 },
        completedCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
        },
        inProgressCount: {
          $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] },
        },
        todoCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Todo'] }, 1, 0] },
        },
        bugCount: {
          $sum: { $cond: [{ $eq: ['$issueType', 'Bug'] }, 1, 0] },
        },
      },
    },
  ]);

  const statsMap = new Map(stats.map((s) => [String(s._id), s]));

  return projects.map((proj) => {
    const plain = proj.toObject ? proj.toObject() : proj;
    const s = statsMap.get(String(plain._id)) || {
      taskCount: 0,
      completedCount: 0,
      inProgressCount: 0,
      todoCount: 0,
      bugCount: 0,
    };
    const progress = s.taskCount > 0 ? Math.round((s.completedCount / s.taskCount) * 100) : 0;

    return {
      ...plain,
      taskCount: s.taskCount,
      completedCount: s.completedCount,
      inProgressCount: s.inProgressCount,
      todoCount: s.todoCount,
      bugCount: s.bugCount,
      progress,
    };
  });
};

module.exports = { enrichProjectsWithStats };
