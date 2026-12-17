const Comment = require('../models/Comment');
const Task = require('../models/Task');

/**
 * GET /api/tasks/:id/comments
 */
const getComments = async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, createdBy: req.user._id });
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const comments = await Comment.find({ task: task._id })
    .populate('author', 'name email avatarColor')
    .sort({ createdAt: 1 });

  res.json({ comments });
};

/**
 * POST /api/tasks/:id/comments
 */
const addComment = async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, createdBy: req.user._id });
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const comment = await Comment.create({
    text: req.body.text,
    task: task._id,
    author: req.user._id,
  });

  const populated = await Comment.findById(comment._id).populate(
    'author',
    'name email avatarColor'
  );

  res.status(201).json({ comment: populated });
};

/**
 * DELETE /api/tasks/:taskId/comments/:commentId
 */
const deleteComment = async (req, res) => {
  const comment = await Comment.findOne({
    _id: req.params.commentId,
    task: req.params.taskId,
    author: req.user._id,
  });

  if (!comment) {
    res.status(404);
    throw new Error('Comment not found');
  }

  await comment.deleteOne();
  res.json({ message: 'Comment deleted successfully', id: req.params.commentId });
};

module.exports = {
  getComments,
  addComment,
  deleteComment,
};
